from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from PIL import Image
from pix2tex.cli import LatexOCR
import io
import os
import uuid
import datetime
import requests

app = Flask(__name__)
CORS(app)

# --- Configuration ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
DB_FILE = os.path.join(BASE_DIR, 'conversions.db')

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{DB_FILE}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

db = SQLAlchemy(app)

# --- Models ---
class Conversion(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    original_filename = db.Column(db.String(255), nullable=False)
    stored_filename = db.Column(db.String(255), nullable=False)
    latex = db.Column(db.Text, nullable=False)
    description = db.Column(db.Text, nullable=True)
    confidence = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'original_filename': self.original_filename,
            'stored_filename': self.stored_filename,
            'latex': self.latex,
            'description': self.description,
            'confidence': self.confidence,
            'created_at': self.created_at.isoformat(),
            'image_url': f'/uploads/{self.stored_filename}' # Helper for frontend
        }

# Initialize DB
with app.app_context():
    db.create_all()

# --- OCR Model ---
print("Loading LaTeX OCR Model...")
model = LatexOCR()
print("Model loaded successfully!")

# --- Helper Functions ---
def generate_description(latex_code):
    try:
        response = requests.post('http://localhost:11434/api/generate', json={
            "model": "qwen2.5-coder:7b",
            "prompt": f"Explain this LaTeX formula briefly (1-2 sentences max), do not include the formula itself in the response: {latex_code}",
            "stream": False
        })
        if response.status_code == 200:
            return response.json().get('response', '').strip()
    except Exception as e:
        print(f"Ollama Error: {e}")
    return "Description unavailable"

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"}), 200

# --- Routes ---
@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/api/history', methods=['GET'])
def get_history():
    # Sort by newest first
    conversions = Conversion.query.order_by(Conversion.created_at.desc()).all()
    return jsonify([c.to_dict() for c in conversions])

@app.route('/api/history/<id>', methods=['DELETE'])
def delete_history_item(id):
    conversion = Conversion.query.get(id)
    if not conversion:
        return jsonify({"error": "Item not found"}), 404
    
    # Try to delete the file
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], conversion.stored_filename)
    if os.path.exists(file_path):
        try:
            os.remove(file_path)
        except Exception as e:
            print(f"Error deleting file: {e}")

    db.session.delete(conversion)
    db.session.commit()
    return jsonify({"message": "Deleted successfully"}), 200

@app.route('/api/convert', methods=['POST'])
def convert_image_to_latex():
    if 'image' not in request.files:
        return jsonify({"error": "No image part provided"}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    try:
        # Read image
        img_bytes = file.read()
        img = Image.open(io.BytesIO(img_bytes))
        
        # Verify image
        try:
             img.verify()
             img = Image.open(io.BytesIO(img_bytes)) # Reopen after verify
        except Exception:
             return jsonify({"error": "Invalid image file"}), 400

        # Run Model
        result_latex = model(img)
        
        # Generate Description
        description = generate_description(result_latex)
        
        # Save to File & DB
        filename = f"{uuid.uuid4().hex}_{file.filename}"
        save_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        # We need to save the bytes we read
        with open(save_path, "wb") as f:
            f.write(img_bytes)

        new_conversion = Conversion(
            id=str(uuid.uuid4()),
            original_filename=file.filename,
            stored_filename=filename,
            latex=result_latex,
            description=description,
            confidence=1.0 # Placeholder
        )
        
        db.session.add(new_conversion)
        db.session.commit()
        
        return jsonify(new_conversion.to_dict())
        
    except Exception as e:
        print(f"Error processing image: {e}")
        return jsonify({"error": "Failed to process image"}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)

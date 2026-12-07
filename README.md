BuddyLetsStudy 
Your Learning Mate — Learn smarter. Not harder.

BuddyLetsStudy is a student-focused learning tool that transforms your own study materials into different learning formats. Upload notes or course documents, choose how you want to study, and generate content designed to make revision easier.
One document. Four ways to learn.

Features
- Simple Summary — Turn study material into an easier-to-understand explanation.
- Important Key Points — Extract the concepts worth focusing on during revision.
- Visual Flowchart — Explore relationships and processes through a flowchart-style representation.
- Quiz Practice — Test your understanding with questions generated from your material.
- File Upload — Work with supported PDF, PPT, PPTX, and DOCX files.
- Choice-driven learning — Select the learning format you want instead of receiving a single fixed output.

Live Demo
Try BuddyLetsStudy: https://arpitdubeyy.github.io/BuddyLetsStudy/

Tech Stack
Frontend
- HTML
- CSS
- JavaScript
Backend
- Python
- FastAPI
Document processing
- PyMuPDF (pymupdf) for PDF text extraction
- python-pptx for PowerPoint files
- python-docx for Word documents

Deployment
- GitHub Pages for the frontend
- Render for the backend API
Project Structure
BuddyLetsStudy/
├── index.html
├── style.css
├── script.js
├── logo.png
└── backend/
    ├── main.py
    └── requirements.txt
The exact repository may include additional files or configuration depending on your deployment setup.

Getting Started
1. Clone the repository
git clone https://github.com/arpitdubeyy/BuddyLetsStudy.git
cd BuddyLetsStudy
2. Run the frontend
Open index.html in your browser, or serve the project folder using a local static web server.
3. Set up the backend
Open a terminal in the backend directory:
cd backend
python -m venv .venv
Activate the virtual environment:

Windows PowerShell
.venv\Scripts\Activate.ps1
macOS / Linux
source .venv/bin/activate
Install dependencies:
pip install -r requirements.txt
Start the FastAPI server:
python -m uvicorn main:app --reload
The local API will usually be available at:
http://127.0.0.1:8000
Interactive API documentation (if enabled by the app):
http://127.0.0.1:8000/docs
Make sure the frontend's configured API URL points to your local backend when developing locally. For the deployed site, it should point to your deployed backend. Keep API configuration and CORS settings aligned with your deployment.

Supported File Types
Format	Extension
PDF	.pdf
PowerPoint	.ppt, .pptx
Word	.docx


Support may depend on the document's extractable text. Scanned PDFs or files with unusual formatting may not produce complete results.
How to Use
1. Open BuddyLetsStudy.
2. Upload your study material.
3. Select Simple Summary, Important Key Points, Visual Flowchart, or Quiz Practice.
4. Generate your selected learning output.
5. Use it to revise, understand, or practice the material.
Why BuddyLetsStudy?
Students often have large notes and presentations but limited time to organize them for revision. BuddyLetsStudy brings several study approaches into one simple workflow, letting learners choose the format that suits the task.
Future Improvements
Ideas for future development may include:
- More control over quiz length and difficulty
- Improved visual learning and flowchart customization
- Better handling of scanned documents
- Additional document formats
- Accessibility and mobile experience refinements
Contributing
Suggestions, bug reports, and contributions are welcome.
1. Fork the repository.
2. Create a feature branch:git checkout -b feature/your-feature
3. Commit your changes:git commit -m "Add: your feature"
4. Push your branch and open a pull request.
For major changes, please open an issue first to discuss the idea.
Issues & Feedback
If you find a bug or have an idea to improve BuddyLetsStudy, open an issue in the repository and include steps to reproduce the problem when possible.
Author
Arpit Dubey
- GitHub: @arpitdubeyy
License
No license has been specified yet. If you plan to make this project open source for reuse and contributions, consider adding a license file (for example, MIT) after deciding how you want others to use your code.
Made for smarter learning. 

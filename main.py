from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import fitz
from pptx import Presentation
from docx import Document
import re
import io
import random

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://arpitdubeyy.github.io"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

def extract_text(filename, content):
    ext = Path(filename).suffix.lower()
    text = ""

    if ext == ".pdf":
        pdf = fitz.open(stream=content, filetype="pdf")
        text = "\n".join(page.get_text() for page in pdf)

    elif ext == ".pptx":
        prs = Presentation(io.BytesIO(content))
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"

    elif ext == ".docx":
        doc = Document(io.BytesIO(content))
        text = "\n".join(p.text for p in doc.paragraphs)

    else:
        raise ValueError("Supported formats: PDF, PPTX, DOCX")

    return text.strip()


def sentences_from(text):
    return [
        s.strip()
        for s in re.split(r'(?<=[.!?])\s+', text)
        if len(s.strip().split()) >= 5
    ]


def make_summary(text):
    sentences = sentences_from(text)
    return " ".join(sentences[:5]) if sentences else text[:1000]


def make_keypoints(text):
    sentences = sentences_from(text)
    return sentences[:10]


def make_flowchart(text):
    sentences = sentences_from(text)
    return sentences[:6]



def make_quiz(text):
    sentences = sentences_from(text)
    questions = []

    # Common words to exclude from options
    stopwords = {
        "the", "which", "there", "their", "these", "those",
        "where", "while", "about", "because", "should",
        "would", "could", "through", "between", "during",
        "before", "after", "being", "other", "another",
        "under", "above", "every", "always", "often",
        "known", "called", "using", "used", "into",
        "from", "with", "without", "have", "has", "this",
        "that", "than", "then", "when", "what", "also"
    }

    # Extract meaningful words from the entire document
    all_words = re.findall(r"\b[A-Za-z]{5,}\b", text)

    word_pool = list({
        word for word in all_words
        if word.lower() not in stopwords
    })

    for sentence in sentences:
        words = sentence.split()

        # Find possible correct answers in the sentence
        candidates = []

        for i, word in enumerate(words):
            clean_word = re.sub(r"[^A-Za-z]", "", word)

            if (
                len(clean_word) >= 5
                and clean_word.lower() not in stopwords
                and clean_word.lower() in {
                    w.lower() for w in word_pool
                }
            ):
                candidates.append((i, clean_word))

        if not candidates:
            continue

        index, answer = random.choice(candidates)

        # Select 3 different distractors from the document
        distractors = [
            word for word in word_pool
            if word.lower() != answer.lower()
        ]

        # Avoid duplicate options
        distractors = list({
            word.lower(): word for word in distractors
        }.values())

        if len(distractors) < 3:
            continue

        selected_distractors = random.sample(distractors, 3)

        # Create the question
        blanked = words.copy()
        blanked[index] = "_____"

        options = selected_distractors + [answer]
        random.shuffle(options)

        questions.append({
            "question": "Complete the statement: " + " ".join(blanked),
            "options": options,
            "correct_index": options.index(answer),
            "explanation": sentence
        })

        if len(questions) >= 5:
            break

    return questions


@app.post("/process")
async def process(
    material: UploadFile = File(...),
    mode: str = Form(...)
):
    content = await material.read()

    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(413, "File exceeds 15 MB")

    try:
        text = extract_text(material.filename, content)
    except Exception as e:
        raise HTTPException(400, str(e))

    if not text:
        raise HTTPException(
            400,
            "No readable text found in document."
        )

    if mode == "summary":
        return {"summary": make_summary(text)}

    if mode == "keypoints":
        return {"key_points": make_keypoints(text)}

    if mode == "flowchart":
        return {"flowchart": make_flowchart(text)}

    if mode == "quiz":
        return {"questions": make_quiz(text)}

    raise HTTPException(400, "Invalid mode")

import sys
import subprocess

def install_and_import(package):
    try:
        import docx
    except ImportError:
        print(f"Installing {package}...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        import docx

install_and_import("python-docx")

from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.style import WD_STYLE_TYPE

def main():
    doc = Document()
    
    # 1. Page Setup: A4, Margins: Left 1.5, Right 1, Top 1, Bottom 1
    for section in doc.sections:
        section.page_width = Inches(8.27)
        section.page_height = Inches(11.69)
        section.left_margin = Inches(1.5)
        section.right_margin = Inches(1.0)
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        
    # 2. Font & Formatting setup for Normal Text
    normal_style = doc.styles['Normal']
    normal_font = normal_style.font
    normal_font.name = 'Times New Roman'
    normal_font.size = Pt(12)
    
    # Spacing & Alignment for Normal Text
    normal_para_format = normal_style.paragraph_format
    normal_para_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    normal_para_format.line_spacing = 1.5
    normal_para_format.space_after = Pt(6)
    normal_para_format.first_line_indent = Inches(0.5)

    # Create Custom Styles for Headings
    # Chapter Title: 16 pt, Bold, ALL CAPS, Center aligned
    chapter_style = doc.styles.add_style('ChapterTitleCustom', WD_STYLE_TYPE.PARAGRAPH)
    chapter_font = chapter_style.font
    chapter_font.name = 'Times New Roman'
    chapter_font.size = Pt(16)
    chapter_font.bold = True
    chapter_font.all_caps = True
    chapter_style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    chapter_style.paragraph_format.space_after = Pt(12)
    chapter_style.paragraph_format.line_spacing = 1.5

    # Section Heading: 14 pt, Bold
    section_style = doc.styles.add_style('SectionHeadingCustom', WD_STYLE_TYPE.PARAGRAPH)
    section_font = section_style.font
    section_font.name = 'Times New Roman'
    section_font.size = Pt(14)
    section_font.bold = True
    section_style.paragraph_format.space_before = Pt(12)
    section_style.paragraph_format.space_after = Pt(6)
    section_style.paragraph_format.line_spacing = 1.5
    section_style.paragraph_format.first_line_indent = Inches(0) # Remove indent

    # Subsection Heading: 12 pt, Bold
    subsection_style = doc.styles.add_style('SubSectionHeadingCustom', WD_STYLE_TYPE.PARAGRAPH)
    subsection_font = subsection_style.font
    subsection_font.name = 'Times New Roman'
    subsection_font.size = Pt(12)
    subsection_font.bold = True
    subsection_style.paragraph_format.space_before = Pt(6)
    subsection_style.paragraph_format.space_after = Pt(6)
    subsection_style.paragraph_format.line_spacing = 1.5
    subsection_style.paragraph_format.first_line_indent = Inches(0)

    # Helpers
    def add_chapter(title):
        p = doc.add_paragraph(title.upper(), style='ChapterTitleCustom')
        return p

    def add_section(title):
        p = doc.add_paragraph(title, style='SectionHeadingCustom')
        return p
        
    def add_subsection(title):
        p = doc.add_paragraph(title, style='SubSectionHeadingCustom')
        return p

    def add_para(text):
        p = doc.add_paragraph(text, style='Normal')
        return p

    # --- CONTENT START ---
    
    # Preliminary Page stub
    add_para("EmoGita: Emotionally Aware Guidance System").runs[0].bold = True
    add_para("Major Project Report").runs[0].bold = True
    add_para("Date: April 2026")
    doc.add_page_break()

    add_chapter("CHAPTER 1: INTRODUCTION")
    add_section("1.1 What is EmoGita?")
    add_para("EmoGita serves as a digital spiritual guide. Rather than offering generic chat responses, it actively listens to the user. By evaluating the acoustic properties of a user's voice (pitch, prosody, intonation) alongside the semantic meaning of their transcribed words, EmoGita forms a nuanced understanding of their emotional state (e.g., Sadness, Fear, Anger, Happiness).")
    add_para("It then cross-references this state with the Bhagavad Gita's verses using semantic vector search and employs a large language model (LLM) to synthesize a calming, deeply personalized response. This response is then conveyed back to the user.")

    add_section("1.2 The User Journey")
    add_para("1. Authentication: The user logs into the React SPA frontend securely via Supabase.")
    add_para("2. Interaction: The user records their current struggle/situation using their microphone.")
    add_para("3. Inference: The frontend streams the audio to the Hugging Face Flask backend. The backend transcribes the audio and simultaneously predicts the user's emotion.")
    add_para("4. Retrieval: Using the detected emotion and transcribed situation, the system fetches relevant historical context about the user, along with the 5 most applicable verses from the Bhagavad Gita.")
    add_para("5. Generation: A Generative AI model acts as \"Krishna\" to offer advice. The advice is synthesized and presented to the user on the dashboard.")
    add_para("6. Analytics: The entire session is logged, contributing to the user's mental health analytics dashboard (tracking emotional stability and trends over time).")

    doc.add_page_break()

    add_chapter("CHAPTER 2: TECHNICAL ARCHITECTURE")
    add_section("2.1 The Technology Stack")
    add_subsection("Frontend")
    add_para("React.js, Framer Motion (Animations), Recharts (Data Visualization), hosted on Vercel.")
    add_subsection("Backend API")
    add_para("Python, Flask, Gunicorn, Docker, hosted on Hugging Face Spaces.")
    add_subsection("Machine Learning")
    add_para("Audio Emotion: Hugging Face Wav2Vec2 (Fine-tuned).")
    add_para("Text Emotion: Custom PyTorch Bidirectional LSTM (BiLSTM).")
    add_para("Speech-to-Text: OpenAI whisper.")
    add_para("Generative Advice: Google gemini-2.5-flash.")
    add_subsection("Databases")
    add_para("Supabase (PostgreSQL): Handles JWT Authentication and Relational analytics.")
    add_para("Qdrant (Vector Store): Embeds and retrieves the Bhagavad Gita verses (emogita_gita) and the user's past reflections (user_reflections).")

    add_section("2.2 System Data Flow")
    add_para("1. /predict: Vercel sends a .webm audio buffer to Hugging Face. The audio is converted to wav (16kHz) and fed through the Wav2Vec2 model to output a 7D voice emotion probability tensor.")
    add_para("2. /speech-to-text: The same audio is passed to Whisper base, returning a standard text string.")
    add_para("3. /text-emotion: The Whisper string is tokenized and passed into the BiLSTM to output a 7D text emotion probability tensor.")
    add_para("4. /fuse-emotion: A mathematical fusion of 0.8 * Voice + 0.2 * Text identifies the dominant state.")
    add_para("5. /rag-gita & /rag-gita-explain: The string and emotion are embedded via Sentence-Transformers. Qdrant calculates Cosine Similarity to find nearest neighbors, passing the retrieved JSON to Gemini 2.5 Flash.")
    add_para("6. /store-emotion: The finalized advice, transcript, and emotion probabilities are shipped via the supabase-py client into PostgreSQL.")

    doc.add_page_break()

    add_chapter("CHAPTER 3: COMPONENT BREAKDOWN & DESIGN RATIONALE")
    add_section("3.1 Audio Transcription")
    add_para("Implementation: OpenAI's whisper (Base Model) running locally on the Hugging Face Docker container.")
    add_para("Rationale: whisper runs natively on the CPU/GPU, eliminating API dependency while preserving massive open-source accuracy across varied accents and background noises.")

    add_section("3.2 Emotion Recognition Fusion Engine")
    add_para("Implementation: A custom fine-tuned facebook/wav2vec2-base model handles acoustic properties, while a custom PyTorch BiLSTM handles semantic properties. The final emotional decision is a weighted fusion of both probabilities.")
    add_para("Rationale: Voice carries immediate emotional timber (prosody, tears, anger volume) that text alone cannot capture, while text carries context. By fusing two specialized, lightweight, local differential models, we achieve low-latency inference on standard hardware.")

    add_section("3.3 Vector Search & Retrieval-Augmented Generation")
    add_para("Implementation: Qdrant Vector Database coupled with sentence-transformers/all-MiniLM-L6-v2.")
    add_para("Rationale: Qdrant was explicitly chosen for its powerful Payload Filtering, allowing the system to rapidly filter out vectors belonging to other users. The all-MiniLM-L6-v2 model provides an optimal balance between performance and latency.")

    add_section("3.4 Sentient Guidance Generation")
    add_para("Implementation: Google Gemini 2.5 Flash API.")
    add_para("Rationale: Gemini 2.5 Flash guarantees sub-second time-to-first-token inference, ensuring the highest conversational responsiveness.")

    doc.add_page_break()

    add_chapter("CHAPTER 4: API ENDPOINTS")
    add_section("4.1 Authentication")
    add_para("POST /register: Registers a new user, checks password strength, and provisions a profile in the PostgreSQL database.")
    add_para("POST /login: Validates credentials and issues a JWT access and refresh token.")

    add_section("4.2 Machine Learning Pipeline")
    add_para("POST /predict: Ingests .webm audio and returns a 7-dimensional voice emotion probability vector via Wav2Vec2.")
    add_para("POST /speech-to-text: Ingests .webm audio and returns a transcribed text string using Whisper.")
    add_para("POST /text-emotion: Ingests a text string and returns a 7-dimensional text emotion probability vector via the BiLSTM.")
    add_para("POST /fuse-emotion: Accepts both Voice and Text probability arrays, fusing them to return the definitive final emotion.")

    add_section("4.3 Guidance & Retrieval (RAG)")
    add_para("POST /rag-gita: Performs a Cosine Similarity Search in Qdrant; returns the top 5 relevant Bhagavad Gita verses and up to 2 past contextual user reflections.")
    add_para("POST /rag-gita-explain: Passes the retrieved verses, context, emotion, and text to Gemini 2.5 Flash to generate empathetic advice.")
    add_para("POST /rag-gita-verse-explain: Explains how a single specific verse applies directly to the user's current situation.")

    add_section("4.4 Persistence & Analytics")
    add_para("POST /store-emotion: Saves the entire transaction (emotion, text, advice) into Supabase SQL and Qdrant vector memory.")
    add_para("GET /emotion-analytics: Calculates a 'stability score' (0-100), emotion trend momentum, and consecutive negative instances from the user's history.")
    add_para("GET /emotion-trend: Returns a time-series mapped dataset of the user's emotional stability for rendering line charts.")
    add_para("GET /emotion-history: Allows pagination and fetching of raw emotion probabilities over time.")

    # Save Document
    doc_path = r"d:\VNR\MAJOR PROJECT\EmoGita-Prod\reports\Major_Project_Report_EmoGita.docx"
    doc.save(doc_path)
    print(f"Document successfully created at: {doc_path}")

if __name__ == '__main__':
    main()

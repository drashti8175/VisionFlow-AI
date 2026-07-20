import uuid
import tiktoken
import chromadb
from app.config import settings

_model = None
chroma = None

def _get_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model

def _get_chroma():
    global chroma
    if chroma is None:
        chroma = chromadb.HttpClient(host=settings.CHROMA_HOST, port=settings.CHROMA_PORT)
    return chroma
COLLECTION_NAME = "meeting_transcripts"
ENCODING = tiktoken.get_encoding("cl100k_base")
CHUNK_SIZE = 512
CHUNK_OVERLAP = 50


def get_collection():
    return _get_chroma().get_or_create_collection(COLLECTION_NAME)


def _chunk_text(text: str) -> list[str]:
    tokens = ENCODING.encode(text)
    chunks = []
    start = 0
    while start < len(tokens):
        end = min(start + CHUNK_SIZE, len(tokens))
        chunks.append(ENCODING.decode(tokens[start:end]))
        start += CHUNK_SIZE - CHUNK_OVERLAP
    return chunks


def _embed(texts: list[str]) -> list[list[float]]:
    return _get_model().encode(texts, convert_to_numpy=True).tolist()


def index_meeting(meeting_id: str, transcript: str, metadata: dict) -> list[str]:
    """Chunk transcript, embed, and store in ChromaDB. Returns list of doc IDs."""
    collection = get_collection()
    chunks = _chunk_text(transcript)
    if not chunks:
        return []

    embeddings = _embed(chunks)
    doc_ids = [f"{meeting_id}-{i}" for i in range(len(chunks))]
    metadatas = [{**metadata, "chunk_index": i} for i in range(len(chunks))]

    collection.upsert(ids=doc_ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)
    return doc_ids


def delete_meeting_embeddings(meeting_id: str):
    collection = get_collection()
    results = collection.get(where={"meeting_id": meeting_id})
    if results["ids"]:
        collection.delete(ids=results["ids"])

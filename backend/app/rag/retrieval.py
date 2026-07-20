from groq import Groq
from app.config import settings
from app.rag.embeddings import get_collection, _embed

client = Groq(api_key=settings.GROQ_API_KEY)

SYSTEM_PROMPT = """You are a meeting search assistant.
Answer the user's question using ONLY the meeting transcript excerpts provided below.
If the answer is not in the excerpts, say "I couldn't find that in the meeting records."
Always cite which meeting the information came from (use the meeting title from metadata).
Be concise and factual."""


def search_and_answer(question: str, user_id: str, top_k: int = 5) -> dict:
    collection = get_collection()
    q_embedding = _embed([question])[0]

    results = collection.query(
        query_embeddings=[q_embedding],
        n_results=top_k,
        where={"user_id": user_id},
        include=["documents", "metadatas", "distances"],
    )

    docs = results["documents"][0] if results["documents"] else []
    metas = results["metadatas"][0] if results["metadatas"] else []

    if not docs:
        return {"answer": "I couldn't find any relevant meeting records.", "sources": []}

    context_parts = []
    sources = []
    for doc, meta in zip(docs, metas):
        title = meta.get("meeting_title", "Unknown Meeting")
        context_parts.append(f"[{title}]: {doc}")
        if title not in sources:
            sources.append(title)

    context = "\n\n".join(context_parts)

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"},
        ],
        temperature=0.2,
    )

    return {
        "answer": response.choices[0].message.content,
        "sources": sources,
    }

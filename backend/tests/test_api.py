from fastapi.testclient import TestClient
from app.main import app


client=TestClient(app)


def test_home():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "EvidenceAI is running!"
    }

def test_health():
    response = client.get("/health")
    assert response.status_code == 200

def test_ask_success():
    response = client.post(
        "/ask",
        json={"question":"What is Kubernetes?"}

    )
    assert response.status_code== 200
    assert "answer" in response.json()

def test_ask_empty_question():
    response =client.post(
        "/ask",
        json={"question":""}
    )
    assert response.status_code== 422

def test_ask_service_unavaiblable():
    response=client.post(
        "/ask",
        json={"question":"error"}
    )
    assert response.status_code==503
    assert response.json()=={
        "detail":"AI service is temporarily unavailable."
    }
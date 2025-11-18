from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import joblib

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       # Allow all origins (or specify your frontend URL)
    allow_credentials=True,
    allow_methods=["*"],       # Allow all methods (GET, POST, DELETE, etc.)
    allow_headers=["*"],       # Allow all headers
)

db = []

model = joblib.load("regression_model.pkl")

class ModelInput(BaseModel):
    area: float
    bedrooms: int
    age: float

class Item(BaseModel):
    id: str

@app.get("/")
def home():
    return {"message": "Hello World"}

@app.get("/items")
def get_all():
    return db

@app.post("/items")
def add_item(item: Item):
    if (not item.id):
        raise HTTPException(status_code=404, detail= "item id is required")
    if (item.id in db):
        raise HTTPException(status_code=404, detail= "item already exists")
    if (len(db) > 15):
        raise HTTPException(status_code=409, detail="Cannot add anymore, db is full!") 
    db.append(item.id)
    return {"added": item.id}

@app.delete("/items/{id}")
def delete_item(id: str):
    if id not in db:
        raise HTTPException(status_code=404, detail="Item not found")
    db.remove(id)
    return {"deleted": id}

@app.post("/predict")
def predict(data: ModelInput):
    df = pd.DataFrame([{
        "area": data.area,
        "bedrooms": data.bedrooms,
        "age": data.age
    }])

    pred = model.predict(df)[0]

    return {"predicted_price": float(pred)}

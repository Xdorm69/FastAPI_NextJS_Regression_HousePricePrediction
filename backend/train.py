import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
import joblib

def train_model():
    # Example dataset
    data = {
        "area": [1000, 1500, 1800, 2400, 3000],
        "bedrooms": [2, 3, 4, 3, 5],
        "age": [10, 15, 20, 5, 8],
        "price": [200000, 250000, 300000, 350000, 450000]
    }

    df = pd.DataFrame(data)

    X = df[["area", "bedrooms", "age"]]
    y = df["price"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

    model = LinearRegression()
    model.fit(X_train, y_train)

    joblib.dump(model, "regression_model.pkl")
    print("Model saved!")

if __name__ == "__main__":
    train_model()

"use client";
import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

const BackendURL: string = "http://127.0.0.1:8000";

const page = () => {
  const [items, setItems] = useState([]);
  const [predictions, setPredictions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await axios.get(BackendURL + "/items");
      setItems(res.data);
    } catch (error: any) {
      toast.error(error.response.data.detail || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const item = formData.get("item");
    try {
      setLoading(true);
      const res = await axios.post(`${BackendURL}/items`, { id: String(item) });
      toast.success("Item added successfully");
      fetchItems();
    } catch (error: any) {
      toast.error(error.response.data.detail || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handlePrediction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const area = formData.get("area") as string;
    const bedrooms = formData.get("bedrooms") as string;
    const age = formData.get("age") as string;

    console.log(formData);

    // Required field check
    if (!area || !bedrooms || !age) {
      toast.error("All fields are mandatory");
      return;
    }

    // Number validation
    if (isNaN(Number(area)) || isNaN(Number(bedrooms)) || isNaN(Number(age))) {
      toast.error("All fields must be valid numbers");
      return;
    }

    try {
      const res: any = await axios.post(BackendURL + "/predict", {
        area: Number(area),
        bedrooms: Number(bedrooms),
        age: Number(age),
      });
      toast.success("Prediction done successfully");
      const price = parseFloat(res.data.predicted_price).toFixed(2);
      setPredictions((prev) => [...prev, price]);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Something went wrong");
    }
  };

  return (
    <section className="bg-zinc-900 w-full min-h-screen text-white px-10 py-6">
      <h1 className="text-2xl font-bold font-sans">FastAPI</h1>

      <form className="mt-5" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-2">
          <label htmlFor="item" className="text-gray-400 font-mono text-xl">
            Add Item
          </label>
          <input
            type="text"
            name="item"
            placeholder="Enter item"
            className="bg-zinc-700 rounded shadow px-2 py-1 w-fit"
          />
        </div>
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 cursor-pointer mt-8 text-white px-5 py-1 rounded shadow"
        >
          Add Item
        </button>
      </form>

      {/* PRINTING ITEMS:  */}
      <div>
        <h1 className="text-2xl font-sans font-semibold mt-10">
          List Of Items
        </h1>

        <div className="grid grid-cols-8 w-full gap-4 mt-4">
          {loading ? (
            <p className="text-gray-300">Loading...</p>
          ) : !items.length ? (
            <p className="text-red-500 opacity-80">No items found</p>
          ) : (
            items.map((item: string, id: number) => (
              <ItemCard item={item} key={id} fetchFn={fetchItems} />
            ))
          )}
        </div>
      </div>

      {/* PREDICTIONS  */}

      <div className="my-10">
        <h1 className="text-2xl font-mono text-gray-400 font-semibold">
          Add Data for Predictions
        </h1>
        <form
          action=""
          onSubmit={handlePrediction}
          className="bg-zinc-700 shadow px-4 py-6 rounded w-fit flex flex-col gap-2 mt-4"
        >
          <input
            type="text"
            name="area"
            placeholder="Enter area"
            className="bg-zinc-600 rounded shadow px-2 py-1 w-fit"
          />
          <input
            type="text"
            name="bedrooms"
            placeholder="Enter bedrooms"
            className="bg-zinc-600 rounded shadow px-2 py-1 w-fit"
          />
          <input
            type="text"
            name="age"
            placeholder="Enter age"
            className="bg-zinc-600 rounded shadow px-2 py-1 w-fit"
          />
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 cursor-pointer mt-8 text-white px-5 py-1 rounded shadow"
          >
            Predict
          </button>
        </form>
      </div>
      <div>
        <h1 className="text-2xl font-sans font-semibold mt-10">Predictions</h1>

        <div className="grid grid-cols-6 w-full gap-4 mt-4">
          {predictions.length > 0 ? (
            predictions.map((pre, id) => (
              <div
                key={id}
                className="w-full h-20 bg-violet-800 rounded shadow text-white flex items-center justify-center"
              >
                {pre} INR
              </div>
            ))
          ) : (
            <p className="text-red-500 opacity-80">No predictions found</p>
          )}
        </div>
      </div>
    </section>
  );
};

const ItemCard = ({ item, fetchFn }: { item: string; fetchFn: () => void }) => {
  const handleDelete = async (id: string) => {
    try {
      const res = await axios.delete(BackendURL + `/items/${id}`);
      toast.success("Item deleted successfully");
      fetchFn();
    } catch (error: any) {
      toast.error(error.response.data.detail || "Something went wrong");
    }
  };

  return (
    <div
      className="bg-emerald-700 w-full h-[100px] flex items-center relative justify-center font-bold rounded shadow"
      key={item}
    >
      <div
        onClick={() => handleDelete(item)}
        className="rounded-full bg-red-400 hover:bg-red-600 cursor-pointer p-2 absolute top-2 right-2 z-10"
      />

      <h1>{item}</h1>
    </div>
  );
};
export default page;

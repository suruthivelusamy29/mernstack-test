//----------SECTION C: Frontend Integration--//
import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { user, loading } = useContext(AuthContext);


  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return children;
}

import ProtectedRoute from './components/ProtectedRoute';
import Products from './pages/Products';

<Route
  path="/products"
  element={
    <ProtectedRoute>
      <Products />
    </ProtectedRoute>
  }
/>


export default ProtectedRoute;

//--------------------------Question 6: Add Product Form---//////////
import React, { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

function AddProduct() {
  const { user } = useContext(AuthContext); // ensure user is logged in
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!title || !price || !imageUrl) {
      setMessage("All fields are required");
      return;
    }

    if (isNaN(price) || Number(price) <= 0) {
      setMessage("Price must be a positive number");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      
      const response = await axios.post(
        "/products",
        { title, price, imageUrl },
        {
          headers: {
            Authorization: `Bearer ${user.token}` // send auth token
          }
        }
      );

      setMessage("Product added successfully!");
      // Clear form
      setTitle("");
      setPrice("");
      setImageUrl("");

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to add product"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "auto" }}>
      <h2>Add New Product</h2>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title:</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label>Price:</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div>
          <label>Image URL:</label>
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Product"}
        </button>
      </form>
    </div>
  );
}

export default AddProduct;
<Route
  path="/add-product"
  element={
    <ProtectedRoute>
      <AddProduct />
    </ProtectedRoute>
  }
/>
//------------------------Question 7: Logout Functionality--------------//
// Part A: Update Header Component
import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Header() {
  const { user, logout } = useContext(AuthContext);

  return (
    <header style={{ display: "flex", justifyContent: "space-between", padding: "10px" }}>
      <h1>MyStore</h1>
      <nav>
        {!user ? (
          <>
            <Link to="/signin" style={{ marginRight: "10px" }}>Sign In</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        ) : (
          <>
            <span style={{ marginRight: "10px" }}>Hello, {user.username}</span>
            <button onClick={logout}>Logout</button>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;
//Part B: AuthContext logout enhancement
import React, { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user")) || null;
  });


  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

  
    setUser(null);

  
    navigate("/");
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}



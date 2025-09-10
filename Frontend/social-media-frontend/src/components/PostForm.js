import { useState } from "react";

// ✅ Use environment variable from Vercel
const API_BASE = process.env.REACT_APP_API_BASE;

export default function PostForm() {
  const [caption, setCaption] = useState("");
  const [image, setImage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  const handleImageChange = (e) => {
    const url = e.target.value;
    setImage(url);
    setImagePreview(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in to create a post.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/posts/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ caption, image }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("✅ Post created successfully!");
        setCaption("");
        setImage("");
        setImagePreview("");
        window.location.href = "/";
      } else {
        alert("❌ " + (data.msg || "Failed to create post"));
      }
    } catch (err) {
      console.error("Post error:", err);
      alert("❌ Error creating post");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          padding: "40px 35px",
          borderRadius: "18px",
          boxShadow: "0 12px 30px rgba(0,0,0,0.15)",
          width: "100%",
          maxWidth: "400px",
          minHeight: "410px",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: "15px",
            fontSize: "24px",
            fontWeight: "bold",
            color: "#333",
          }}
        >
          ✨ Create a New Post
        </h2>

        <input
          type="text"
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          required
          style={{
            padding: "14px 16px",
            borderRadius: "10px",
            border: "1px solid #ccc",
            fontSize: "15px",
            outline: "none",
            transition: "border 0.2s ease",
          }}
          onFocus={(e) => (e.target.style.border = "1px solid #4facfe")}
          onBlur={(e) => (e.target.style.border = "1px solid #ccc")}
        />

        <input
          type="text"
          placeholder="Paste image URL..."
          value={image}
          onChange={handleImageChange}
          required
          style={{
            padding: "14px 16px",
            borderRadius: "10px",
            border: "1px solid #ccc",
            fontSize: "15px",
            outline: "none",
            transition: "border 0.2s ease",
          }}
          onFocus={(e) => (e.target.style.border = "1px solid #4facfe")}
          onBlur={(e) => (e.target.style.border = "1px solid #ccc")}
        />

        {imagePreview && (
          <div style={{ textAlign: "center" }}>
            <img
              src={imagePreview}
              alt="Preview"
              style={{
                maxWidth: "100%",
                borderRadius: "14px",
                marginTop: "12px",
                boxShadow: "0 6px 16px rgba(0,0,0,0.1)",
              }}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          style={{
            padding: "16px",
            borderRadius: "12px",
            border: "none",
            background: isLoading
              ? "linear-gradient(135deg, #bbb, #999)"
              : "linear-gradient(135deg, #4facfe, #00f2fe)",
            color: "#fff",
            fontWeight: "bold",
            fontSize: "16px",
            cursor: isLoading ? "not-allowed" : "pointer",
            transition: "all 0.3s ease",
          }}
          onMouseEnter={(e) => {
            if (!isLoading) e.target.style.opacity = "0.9";
          }}
          onMouseLeave={(e) => {
            if (!isLoading) e.target.style.opacity = "1";
          }}
        >
          {isLoading ? "Posting..." : "🚀 Create Post"}
        </button>
      </form>
    </div>
  );
}

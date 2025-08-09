import { useState } from "react";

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
      const res = await fetch("http://localhost:5050/api/posts/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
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
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(20px)",
        borderRadius: "20px",
        padding: "40px",
        boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        width: "100%",
        maxWidth: "500px"
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <h1 style={{
            fontSize: "32px",
            fontWeight: "bold",
            background: "linear-gradient(135deg, #4facfe, #00f2fe)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: "8px"
          }}>
            📸 Create New Post
          </h1>
          <p style={{
            color: "#666",
            fontSize: "16px",
            margin: "0"
          }}>
            Share your moment with the world
          </p>
        </div>

        {/* Post Form */}
        <form onSubmit={handleSubmit}>
          {/* Caption Field */}
          <div style={{ marginBottom: "25px" }}>
            <label style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "600",
              color: "#333",
              fontSize: "14px"
            }}>
              What's on your mind?
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              required
              rows="4"
              style={{
                width: "100%",
                padding: "16px",
                border: "2px solid #e1e5e9",
                borderRadius: "12px",
                fontSize: "16px",
                backgroundColor: "#fff",
                transition: "all 0.3s ease",
                outline: "none",
                boxSizing: "border-box",
                resize: "vertical",
                fontFamily: "Arial, sans-serif"
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#4facfe";
                e.target.style.boxShadow = "0 0 0 3px rgba(79, 172, 254, 0.1)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e1e5e9";
                e.target.style.boxShadow = "none";
              }}
              placeholder="Share your thoughts, experiences, or just say hello..."
            />
          </div>

          {/* Image URL Field */}
          <div style={{ marginBottom: "25px" }}>
            <label style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "600",
              color: "#333",
              fontSize: "14px"
            }}>
              Image URL (Optional)
            </label>
            <input
              type="url"
              value={image}
              onChange={handleImageChange}
              style={{
                width: "100%",
                padding: "14px 16px",
                border: "2px solid #e1e5e9",
                borderRadius: "12px",
                fontSize: "16px",
                backgroundColor: "#fff",
                transition: "all 0.3s ease",
                outline: "none",
                boxSizing: "border-box"
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#4facfe";
                e.target.style.boxShadow = "0 0 0 3px rgba(79, 172, 254, 0.1)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e1e5e9";
                e.target.style.boxShadow = "none";
              }}
              placeholder="https://example.com/image.jpg"
            />
            
            {/* Image Preview */}
            {imagePreview && (
              <div style={{
                marginTop: "15px",
                padding: "10px",
                backgroundColor: "#f8f9fa",
                borderRadius: "8px",
                border: "1px solid #e1e5e9"
              }}>
                <p style={{
                  fontSize: "12px",
                  color: "#666",
                  margin: "0 0 8px 0",
                  fontWeight: "600"
                }}>
                  Image Preview:
                </p>
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{
                    width: "100%",
                    maxHeight: "200px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "1px solid #ddd"
                  }}
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "block";
                  }}
                />
                <p style={{
                  display: "none",
                  color: "#e74c3c",
                  fontSize: "14px",
                  margin: "10px 0 0 0",
                  textAlign: "center"
                }}>
                  ❌ Invalid image URL
                </p>
              </div>
            )}
          </div>

          {/* Post Button */}
          <button
            type="submit"
            disabled={isLoading || !caption.trim()}
            style={{
              width: "100%",
              padding: "16px",
              background: isLoading || !caption.trim()
                ? "linear-gradient(135deg, #ccc, #aaa)" 
                : "linear-gradient(135deg, #4facfe, #00f2fe)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: isLoading || !caption.trim() ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
              transform: "translateY(0)",
              boxShadow: "0 4px 15px rgba(79, 172, 254, 0.4)",
              marginBottom: "15px"
            }}
            onMouseEnter={(e) => {
              if (!isLoading && caption.trim()) {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 8px 25px rgba(79, 172, 254, 0.6)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading && caption.trim()) {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 4px 15px rgba(79, 172, 254, 0.4)";
              }
            }}
          >
            {isLoading ? "📤 Posting..." : "🚀 Share Post"}
          </button>

          {/* Cancel Button */}
          <button
            type="button"
            onClick={() => window.location.href = "/"}
            style={{
              width: "100%",
              padding: "12px",
              background: "transparent",
              color: "#666",
              border: "2px solid #e1e5e9",
              borderRadius: "12px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.3s ease"
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = "#4facfe";
              e.target.style.color = "#4facfe";
              e.target.style.backgroundColor = "rgba(79, 172, 254, 0.05)";
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = "#e1e5e9";
              e.target.style.color = "#666";
              e.target.style.backgroundColor = "transparent";
            }}
          >
            Cancel
          </button>
        </form>

        {/* Tips Section */}
        <div style={{
          marginTop: "25px",
          padding: "15px",
          backgroundColor: "rgba(79, 172, 254, 0.05)",
          borderRadius: "12px",
          border: "1px solid rgba(79, 172, 254, 0.1)"
        }}>
          <p style={{
            fontSize: "12px",
            color: "#4facfe",
            margin: "0",
            fontWeight: "600",
            textAlign: "center"
          }}>
            💡 Tip: Add an image URL to make your post more engaging!
          </p>
        </div>
      </div>
    </div>
  );
}
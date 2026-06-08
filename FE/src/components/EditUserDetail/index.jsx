import React, { useState, useEffect } from "react";
import { Typography, TextField, Button, Box, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData"; // Nhớ import hàm gọi API của bạn

function EditProfile({ currentUser, setCurrentUser }) {
  const navigate = useNavigate();

  //Tạo state để lưu trữ dữ liệu form
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    description: "",
    occupation: "",
  });

  //Đổ dữ liệu cũ của user vào form ngay khi mở trang
  useEffect(() => {
    if (currentUser) {
      setFormData({
        first_name: currentUser.first_name || "",
        last_name: currentUser.last_name || "",
        description: currentUser.description || "",
        occupation: currentUser.occupation || "",
      });
    }
  }, [currentUser]);

  //Hàm xử lý khi người dùng gõ phím
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  //Hàm xử lý khi bấm nút Lưu
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetchModel(`/user/${currentUser._id}`, {
        method: "POST",
        data: formData,
      });

      alert("Cập nhật thông tin thành công!");

      //Cập nhật lại state currentUser
      setCurrentUser({ ...currentUser, ...formData });

      // Lưu xongvề lại trang chi tiết cá nhân
      navigate(`/users/${currentUser._id}`);
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      alert("Cập nhật thất bại. Vui lòng thử lại!");
    }
  };

  return (
    <Paper style={{ padding: "20px", maxWidth: "500px", margin: "0 auto" }}>
      <Typography variant="h5" gutterBottom>
        Chỉnh sửa thông tin
      </Typography>

      <form onSubmit={handleSubmit}>
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Họ (First Name)"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            fullWidth
            required
          />
          <TextField
            label="Tên (Last Name)"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            fullWidth
            required
          />
          <TextField
            label="Mô tả bản thân"
            name="description"
            value={formData.description}
            onChange={handleChange}
            fullWidth
            multiline
            rows={3}
          />
          <TextField
            label="Nghề nghiệp"
            name="occupation"
            value={formData.occupation}
            onChange={handleChange}
            fullWidth
          />

          <Box display="flex" justifyContent="space-between" mt={2}>
            {/* Nút Hủy - Quay về trang trước */}
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => navigate(-1)}
              sx={{ textDecoration: "none" }}
            >
              Hủy bỏ
            </Button>

            {/* Nút Lưu - Submit form */}
            <Button type="submit" variant="contained" color="primary">
              Lưu thay đổi
            </Button>
          </Box>
        </Box>
      </form>
    </Paper>
  );
}

export default EditProfile;

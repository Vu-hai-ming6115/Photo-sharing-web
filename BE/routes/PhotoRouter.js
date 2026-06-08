const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

// CẤU HÌNH MULTER ĐỂ NHẬN FILE ẢNH

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { error } = require("console");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = "./images";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

//LẤY DANH SÁCH ẢNH CỦA USER
router.get("/photosOfUser/:id", async (request, response) => {
  const userId = request.params.id;

  try {
    const photos = await Photo.find({ user_id: userId });

    if (!photos || photos.length === 0) {
      return response.status(200).json([]);
    }

    const photosObj = JSON.parse(JSON.stringify(photos));

    await Promise.all(
      photosObj.map(async (photo) => {
        if (photo.comments && photo.comments.length > 0) {
          await Promise.all(
            photo.comments.map(async (comment) => {
              const user = await User.findById(
                comment.user_id,
                "_id first_name last_name"
              );
              comment.user = user;
              delete comment.user_id;
            })
          );
        }
      })
    );

    response.status(200).json(photosObj);
  } catch (err) {
    response
      .status(500)
      .json({ message: "Lỗi hệ thống khi truy vấn ảnh", error: err.message });
  }
});

//Xoa anh cua User
router.delete("/photosOfUser/:id", async (req, res) => {
  try {
    const photoId = req.params.id;
    photo = await Photo.findById(photoId);
    const userId = req.user.userId;

    if (!photo) {
      return res.status(404).json({ message: "khong tim thay anh" });
    }

    if (photo.user_id.toString() !== userId) {
      return res.status(403).json({ message: "ban khong duoc xoa anh nay" });
    }

    await Photo.findByIdAndDelete(photoId);
    return res.status(200).json({ message: "xoa thanh cong!" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "khong the xoa anh", error: err.message });
  }
});

//LẤY DANH SÁCH COMMENT CỦA USER
router.get("/commentsOfUser/:id", async (req, res) => {
  const userId = req.params.id;
  try {
    const allPhotos = await Photo.find({});
    const userComments = [];

    allPhotos.forEach((photo) => {
      if (photo.comments) {
        photo.comments.forEach((comment) => {
          if (comment.user_id && comment.user_id.toString() === userId) {
            userComments.push({
              comment: comment.comment,
              date_time: comment.date_time,
              photo_file_name: photo.file_name,
              photo_id: photo._id,
            });
          }
        });
      }
    });

    res.status(200).json(userComments);
  } catch (err) {
    res
      .status(500)
      .send("Lỗi hệ thống khi lấy danh sách comment: " + err.message);
  }
});

//them comment
router.post("/commentsOfPhoto/:photo_id", async (req, res) => {
  const photoId = req.params.photo_id;
  const { comment } = req.body;
  const userId = req.user.userId;

  if (!comment || comment.trim().length === 0) {
    return res.status(400).send("Bình luận không được để trống");
  }

  try {
    const photo = await Photo.findById(photoId);
    if (!photo) return res.status(404).send("Không tìm thấy ảnh");

    // Push comment mới vào mảng comments của ảnh
    photo.comments.push({
      comment: comment,
      date_time: new Date(),
      user_id: userId,
    });

    // Lệnh lưu vào Database chuẩn xác
    await photo.save();
    res.status(200).send("Thêm bình luận thành công!");
  } catch (err) {
    res.status(500).send("Lỗi hệ thống khi thêm bình luận: " + err.message);
  }
});

router.delete("/commentsOfPhoto/:Photo_id/:comment_id", async (req, res) => {
  try {
    const { Photo_id, comment_id } = req.params;
    const userId = req.user.userId;

    const photo = await Photo.findById(Photo_id);
    if (!photo) {
      return res.status(404).json({ message: "khong tim thay anh" });
    }

    const comment = photo.comments.id(comment_id);
    if (!comment) {
      return res.status(404).json({ message: "khong tim thay comment" });
    }

    if (comment.user_id.toString() !== userId) {
      return res
        .status(403)
        .json({ message: "ban khong co quyen xoa comment nay!" });
    }

    photo.comments.pull(comment_id);
    await photo.save();

    return res.status(200).json({ message: "xoa thanh cong comment!" });
  } catch (err) {
    res.status(500).json({ message: "Loi xoa binh luan", error: err.message });
  }
});

//update comment
router.put("/commentsOfPhoto/:photo_id/:comment_id", async (req, res) => {
  try {
    const { photo_id, comment_id } = req.params;
    const { comment: newText } = req.body;
    const userId = req.user.userId;

    if (!newText || newText.trim() === "")
      return res.status(400).json({ message: "noi dung khong duoc de trong" });

    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(404).json({ message: "khong tim thay anh" });
    }

    const comment = photo.comments.id(comment_id);
    if (!comment)
      return res.status(404).json({ message: "khong tim thay comment" });

    if (userId !== comment.user_id.toString()) {
      return res
        .status(403)
        .json({ message: "ban khong co quyen sua comment nay" });
    }
    comment.comment = newText;
    await photo.save();
    return res.status(200).json({ message: "sua thanh cong binh luan" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "sua binh luan that bai", error: err.message });
  }
});

//UPLOAD ẢNH MỚI
router.post("/photos/new", upload.single("uploadedphoto"), async (req, res) => {
  if (!req.file) {
    return res.status(400).send("Vui lòng chọn một file ảnh để tải lên");
  }

  const userId = req.user.userId;

  try {
    await Photo.create({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: userId,
      comments: [],
    });

    res.status(200).send("Upload ảnh thành công!");
  } catch (err) {
    res.status(500).send("Lỗi khi lưu ảnh vào Database: " + err.message);
  }
});

// like anh

router.post("/photos/:id/like", async (req, res) => {
  try {
    const photoId = req.params.id;
    const userId = req.user.userId;

    const photo = await Photo.findById(photoId);
    if (!photo) {
      return res.status(404).json({ message: "khong tim thay anh!" });
    }

    if (!photo.likes) {
      photo.likes = [];
    }

    const likeIndex = photo.likes.indexOf(userId);

    if (likeIndex === -1) {
      photo.likes.push(userId);
    } else {
      photo.likes.splice(likeIndex, 1);
    }

    await photo.save();
    res.status(200).json({ message: "like thanh cong!" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "loi khi like bai viet!", error: err.message });
  }
});

module.exports = router;

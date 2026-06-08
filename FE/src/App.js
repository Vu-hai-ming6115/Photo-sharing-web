import "./App.css";
import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import { Route, Routes, Navigate, useNavigate } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";
import HomeView from "./components/HomeView";
import EditProfile from "./components/EditUserDetail";
import UserComments from "./components/UserComments";

const App = (props) => {
  const [advancedFeature, setAdvancedFeature] = useState(false);
  const [topBarContext, setTopBarContext] = useState("Home");

  // Khởi tạo state quản lý người dùng từ localStorage
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const navigate = useNavigate();

  // Hàm xử lý khi Đăng nhập thành công
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem("token", user.token);
    localStorage.setItem("user", JSON.stringify(user));
    navigate("/");
  };

  // Hàm xử lý khi Đăng xuất
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="app-container">
      <Grid container spacing={2}>
        {/* TopBar */}
        <Grid item xs={12}>
          <TopBar
            context={topBarContext}
            advancedFeature={advancedFeature}
            setAdvancedFeature={setAdvancedFeature}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
        </Grid>

        <Grid item xs={12}>
          <div className="main-topbar-buffer" />
        </Grid>

        {currentUser && (
          <Grid item sm={3} xs={12}>
            <Paper className="main-grid-item">
              <UserList />
            </Paper>
          </Grid>
        )}

        <Grid item sm={currentUser ? 9 : 12} xs={12}>
          <Paper className="main-grid-item">
            <Routes>
              {!currentUser ? (
                <>
                  <Route
                    path="/login"
                    element={
                      <LoginRegister onLoginSuccess={handleLoginSuccess} />
                    }
                  />

                  <Route path="*" element={<Navigate to="/login" replace />} />
                </>
              ) : (
                <>
                  <Route
                    path="/"
                    element={<Navigate to="/HomeView" replace />}
                  />
                  <Route path="/HomeView" element={<HomeView />} />
                  <Route
                    path="*"
                    element={<div>404 - Không tìm thấy trang</div>}
                  />
                  <Route
                    path="/users/:userId"
                    element={<UserDetail setTopBarContext={setTopBarContext} />}
                  />
                  <Route
                    path="/photos/:userId"
                    element={
                      <UserPhotos
                        advancedFeature={advancedFeature}
                        setTopBarContext={setTopBarContext}
                        currentUser={currentUser}
                      />
                    }
                  />
                  <Route
                    path="/edit-profile"
                    element={
                      <EditProfile
                        currentUser={currentUser}
                        setCurrentUser={setCurrentUser}
                      />
                    }
                  />
                  <Route
                    path="/photos/:userId/:photoId"
                    element={
                      <UserPhotos
                        advancedFeature={advancedFeature}
                        setTopBarContext={setTopBarContext}
                      />
                    }
                  />
                  <Route
                    path="/comments/:userId"
                    element={
                      <UserComments setTopBarContext={setTopBarContext} />
                    }
                  />
                  <Route
                    path="/login"
                    element={<Navigate to={`/`} replace />}
                  />
                  <Route path="/users" element={<UserList />} />
                </>
              )}
            </Routes>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
};

export default App;

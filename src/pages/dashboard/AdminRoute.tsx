import React from "react";
import { Navigate, useLocation, NavLink } from "react-router-dom";
import { Box, Container, Typography, Button, Paper, Alert } from "@mui/material";
import { useAuth, ADMIN_EMAIL } from "../../context/AuthContext";
import { Icon } from "../../assets/icon";

interface AdminRouteProps {
  children: React.ReactNode;
}

export const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const location = useLocation();

  // 1. Not logged in at all -> redirect to login with state
  if (!isAuthenticated) {
    return (
      <Container maxWidth="sm" sx={{ pt: { xs: 18, md: 24 }, pb: 12 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            textAlign: "center",
            borderRadius: 4,
            bgcolor: "surfaceContainerLow",
            border: "1px solid",
            borderColor: "outlineVariant",
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              bgcolor: "primary.light",
              color: "primary.dark",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: "auto",
              mb: 3,
            }}
          >
            <Icon.LockIcon sx={{ fontSize: 36 }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1.5, color: "text.primary" }}>
            Yêu cầu quyền Quản trị viên
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 3, lineHeight: 1.6 }}>
            Vui lòng đăng nhập với tài khoản quản trị viên <strong>{ADMIN_EMAIL}</strong> để truy cập Dashboard và Portal quản lý.
          </Typography>
          <Alert severity="info" sx={{ mb: 4, textAlign: "left", borderRadius: 2 }}>
            Chỉ tài khoản được cấp quyền <strong>{ADMIN_EMAIL}</strong> mới có thể xem và cập nhật đơn hàng, sản phẩm.
          </Alert>
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2, justifyContent: "center" }}>
            <Button
              component={NavLink}
              to="/auth/login"
              state={{ from: location }}
              variant="contained"
              className="honey-gradient"
              sx={{ fontWeight: 700, borderRadius: 2.5, px: 3, py: 1.2 }}
            >
              Đăng nhập tài khoản Admin
            </Button>
            <Button
              component={NavLink}
              to="/"
              variant="outlined"
              sx={{ fontWeight: 600, borderRadius: 2.5, px: 3, py: 1.2, borderColor: "outline" }}
            >
              Về trang chủ
            </Button>
          </Box>
        </Paper>
      </Container>
    );
  }

  // 2. Logged in, but NOT the authorized admin email
  if (!isAdmin) {
    return (
      <Container maxWidth="sm" sx={{ pt: { xs: 18, md: 24 }, pb: 12 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            textAlign: "center",
            borderRadius: 4,
            bgcolor: "surfaceContainerLow",
            border: "1px solid",
            borderColor: "error.main",
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              bgcolor: "#fee2e2",
              color: "error.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: "auto",
              mb: 3,
            }}
          >
            <Icon.CancelIcon sx={{ fontSize: 36 }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1.5, color: "error.main" }}>
            Truy cập bị từ chối (403 Forbidden)
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 2, lineHeight: 1.6 }}>
            Bạn đang đăng nhập bằng email: <strong>{user?.email || "Không xác định"}</strong>.
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 3, lineHeight: 1.6 }}>
            Khu vực Dashboard quản lý chỉ cho phép truy cập đối với tài khoản quản trị viên chính thức:{" "}
            <strong style={{ color: "#ba1a1a" }}>{ADMIN_EMAIL}</strong>.
          </Typography>
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2, justifyContent: "center" }}>
            <Button
              onClick={async () => {
                await logout();
              }}
              component={NavLink}
              to="/auth/login"
              variant="contained"
              color="error"
              sx={{ fontWeight: 700, borderRadius: 2.5, px: 3, py: 1.2 }}
            >
              Đăng nhập tài khoản khác
            </Button>
            <Button
              component={NavLink}
              to="/"
              variant="outlined"
              sx={{ fontWeight: 600, borderRadius: 2.5, px: 3, py: 1.2, borderColor: "outline" }}
            >
              Về trang chủ
            </Button>
          </Box>
        </Paper>
      </Container>
    );
  }

  // 3. User is authorized admin -> grant access
  return <>{children}</>;
};

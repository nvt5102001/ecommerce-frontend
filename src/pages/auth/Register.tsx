import {
  Box,
  Grid,
  Typography,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  Alert,
  CircularProgress,
  InputAdornment,
} from "@mui/material";
import { Lock, Mail, User as UserIcon, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { authService } from "../../services";
import logo from "../../assets/images/logo.png";

export const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim() || !password.trim()) {
      setError("Vui lòng nhập email và mật khẩu.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    if (!agreeTerms) {
      setError("Vui lòng đồng ý với Điều khoản & Điều kiện.");
      return;
    }

    setLoading(true);
    try {
      const res = await authService.register({
        email,
        password,
        name,
        phone,
      });
      setSuccess(res.message || "Đăng ký thành công! Đang chuyển đến trang đăng nhập...");
      setTimeout(() => {
        navigate("/auth/login");
      }, 1500);
    } catch (err: any) {
      console.error("Register error:", err);
      const msg = err.response?.data?.message || "Đăng ký thất bại. Vui lòng thử lại.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#FDFBF7",
        p: { xs: 2, md: 6 },
      }}
    >
      <Grid
        container
        sx={{
          maxWidth: "1150px",
          width: "100%",
          bgcolor: "#ffffff",
          borderRadius: 4,
          overflow: "hidden",
          border: "1px solid #E8DEC9",
          boxShadow: "0 20px 48px rgba(146, 64, 14, 0.08)",
        }}
      >
        {/* Left Side: Branding & Story */}
        <Grid
          size={{ xs: 0, lg: 6 }}
          sx={{
            display: { xs: "none", lg: "flex" },
            flexDirection: "column",
            justifyContent: "space-between",
            p: 6,
            bgcolor: "#FAF7F0",
            borderRight: "1px solid #E8DEC9",
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 4 }}>
              <Box
                component="img"
                src={logo}
                alt="Tư Hường Food Logo"
                sx={{ width: 44, height: 44, borderRadius: "50%", border: "2px solid #D97706" }}
              />
              <Box>
                <Typography variant="h6" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16" }}>
                  Tư Hường Food
                </Typography>
                <Typography variant="caption" sx={{ color: "#92400E", fontWeight: 700 }}>
                  Mật Ong Rừng Sơn Động
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 4, maxWidth: 420 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#D97706", mb: 1.5 }}>
                <Sparkles size={16} />
                <Typography variant="caption" sx={{ fontWeight: 800, textTransform: "uppercase" }}>
                  Đồng Hành Cùng Sức Khỏe Gia Đình
                </Typography>
              </Box>
              <Typography
                variant="h3"
                className="font-serif"
                sx={{ color: "#1F1A16", fontWeight: 800, mb: 2.5, lineHeight: 1.25 }}
              >
                Trải Nghiệm Hương Vị Rừng Sâu Nguyên Bản
              </Typography>
              <Typography variant="body2" sx={{ color: "#6B5A47", lineHeight: 1.8 }}>
                Đăng ký tài khoản để theo dõi đơn hàng dễ dàng, lưu địa chỉ giao hàng và nhận ưu đãi độc quyền từ các vụ mật hoa rừng mới nhất.
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              p: 2.5,
              bgcolor: "rgba(255, 255, 255, 0.8)",
              backdropFilter: "blur(6px)",
              borderRadius: 3,
              border: "1px solid #E8DEC9",
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            <ShieldCheck size={28} color="#D97706" />
            <Typography variant="caption" sx={{ color: "#4A3E31", fontWeight: 600 }}>
              Mật ong thô nguyên chất 100%, bọc chống sốc đa lớp khi giao hàng toàn quốc.
            </Typography>
          </Box>
        </Grid>

        {/* Right Side: Register Form */}
        <Grid
          size={{ xs: 12, lg: 6 }}
          sx={{
            p: { xs: 4, sm: 6, md: 8 },
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            bgcolor: "#ffffff",
          }}
        >
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", mb: 1 }}>
              Tạo Tài Khoản Mới
            </Typography>
            <Typography variant="body2" sx={{ color: "#6B5A47" }}>
              Tham gia cộng đồng thưởng thức mật ong rừng tự nhiên Sơn Động.
            </Typography>
          </Box>

          <Box component="form" onSubmit={handleRegister} sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            {error && (
              <Alert severity="error" sx={{ borderRadius: 2.5 }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ borderRadius: 2.5 }}>
                {success}
              </Alert>
            )}

            <TextField
              fullWidth
              label="Họ và tên"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nguyễn Văn A"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <UserIcon size={18} color="#8E8272" />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2.5, bgcolor: "#FAF7F0" },
              }}
            />

            <TextField
              fullWidth
              label="Email *"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@gmail.com"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Mail size={18} color="#8E8272" />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2.5, bgcolor: "#FAF7F0" },
              }}
            />

            <TextField
              fullWidth
              label="Số điện thoại"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0989308772"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone size={18} color="#8E8272" />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2.5, bgcolor: "#FAF7F0" },
              }}
            />

            <TextField
              fullWidth
              label="Mật khẩu *"
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock size={18} color="#8E8272" />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2.5, bgcolor: "#FAF7F0" },
              }}
            />

            <TextField
              fullWidth
              label="Xác nhận mật khẩu *"
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock size={18} color="#8E8272" />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2.5, bgcolor: "#FAF7F0" },
              }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  sx={{ color: "#D9C4A6", "&.Mui-checked": { color: "#92400E" } }}
                />
              }
              label={
                <Typography variant="caption" sx={{ color: "#6B5A47" }}>
                  Tôi đồng ý với Điều khoản sử dụng và Chính sách bảo mật của Tư Hường Food.
                </Typography>
              }
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                bgcolor: "#92400E",
                color: "#ffffff",
                py: 1.5,
                borderRadius: 2.5,
                fontWeight: 800,
                fontSize: "1rem",
                "&:hover": { bgcolor: "#78350F" },
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : "Đăng Ký Tài Khoản"}
            </Button>
          </Box>

          <Typography variant="body2" sx={{ mt: 3, textAlign: "center", color: "#6B5A47" }}>
            Đã có tài khoản?{" "}
            <Link component={NavLink} to="/auth/login" sx={{ color: "#92400E", fontWeight: 800, textDecoration: "none" }}>
              Đăng nhập ngay
            </Link>
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
};

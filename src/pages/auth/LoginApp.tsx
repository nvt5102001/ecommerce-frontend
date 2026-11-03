import {
  Box,
  Grid,
  Typography,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  IconButton,
  InputAdornment,
  Divider,
  Alert,
  CircularProgress,
} from "@mui/material";
import { Lock, Mail, Eye, EyeOff, Sparkles, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth, ADMIN_EMAIL } from "../../context/AuthContext";
import logo from "../../assets/images/logo.png";

export const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSignin(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError(null);
    if (!email.trim() || !password.trim()) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      const isAdminUser = email.toLowerCase().trim() === ADMIN_EMAIL.toLowerCase();
      const from =
        (location.state as { from?: { pathname: string } })?.from?.pathname ||
        (isAdminUser ? "/dashboard" : "/");
      navigate(from, { replace: true });
    } catch (err: any) {
      console.error("Login error:", err);
      const msg =
        err.response?.data?.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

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
        {/* Left Side: Branding & Editorial Story */}
        <Grid
          size={{ xs: 0, lg: 6 }}
          sx={{
            display: { xs: "none", lg: "flex" },
            flexDirection: "column",
            justifyContent: "space-between",
            p: 6,
            bgcolor: "#FAF7F0",
            borderRight: "1px solid #E8DEC9",
            position: "relative",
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

            <Box sx={{ mt: 6, maxWidth: 420 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#D97706", mb: 1.5 }}>
                <Sparkles size={16} />
                <Typography variant="caption" sx={{ fontWeight: 800, textTransform: "uppercase" }}>
                  100% Mật Thô Tự Nhiên
                </Typography>
              </Box>
              <Typography
                variant="h3"
                className="font-serif"
                sx={{ color: "#1F1A16", fontWeight: 800, mb: 2.5, lineHeight: 1.25 }}
              >
                Giọt Mật Tinh Túy Từ Đại Ngàn Sơn Động
              </Typography>
              <Typography variant="body2" sx={{ color: "#6B5A47", lineHeight: 1.8 }}>
                Hương vị sánh đậm, ngọt thanh chuẩn vị truyền thống Kinh Bắc. Bảo toàn trọn vẹn vi chất dinh dưỡng và enzym sống cho sức khỏe cả gia đình.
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
              Cam kết hoàn tiền 200% nếu phát hiện mật giả, mật pha đường công nghiệp.
            </Typography>
          </Box>
        </Grid>

        {/* Right Side: Login Form */}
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
              Đăng Nhập Tài Khoản
            </Typography>
            <Typography variant="body2" sx={{ color: "#6B5A47" }}>
              Vui lòng nhập email và mật khẩu để tiếp tục.
            </Typography>
          </Box>

          <Box component="form" onSubmit={handleSignin} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {(location.state as { message?: string })?.message && !error && (
              <Alert severity="info" sx={{ borderRadius: 2.5 }}>
                {(location.state as { message?: string }).message}
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ borderRadius: 2.5 }}>
                {error}
              </Alert>
            )}

            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#4A3E31", textTransform: "uppercase", letterSpacing: "0.05em", mb: 1, display: "block" }}>
                Email đăng nhập
              </Typography>
              <TextField
                fullWidth
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail size={18} color="#8E8272" />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2.5, bgcolor: "#FAF7F0" },
                }}
              />
            </Box>

            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#4A3E31", textTransform: "uppercase", letterSpacing: "0.05em", mb: 1, display: "block" }}>
                Mật khẩu
              </Typography>
              <TextField
                fullWidth
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock size={18} color="#8E8272" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2.5, bgcolor: "#FAF7F0" },
                }}
              />
            </Box>

            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <FormControlLabel
                control={<Checkbox size="small" sx={{ color: "#D9C4A6", "&.Mui-checked": { color: "#92400E" } }} />}
                label={<Typography variant="body2" sx={{ color: "#6B5A47" }}>Ghi nhớ đăng nhập</Typography>}
              />
              <Link href="#" variant="body2" sx={{ color: "#92400E", fontWeight: 600, textDecoration: "none" }}>
                Quên mật khẩu?
              </Link>
            </Box>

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
              {loading ? <CircularProgress size={24} color="inherit" /> : "Đăng Nhập"}
            </Button>
          </Box>

          <Typography variant="body2" sx={{ mt: 4, textAlign: "center", color: "#6B5A47" }}>
            Chưa có tài khoản?{" "}
            <Link component={NavLink} to="/auth/register" sx={{ color: "#92400E", fontWeight: 800, textDecoration: "none" }}>
              Đăng ký ngay
            </Link>
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
};

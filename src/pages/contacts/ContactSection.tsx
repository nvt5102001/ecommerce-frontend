import React, { useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  TextField,
  Button,
  Snackbar,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Sparkles,
} from "lucide-react";

export const ContactSection: React.FC = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [purpose, setPurpose] = useState("tu-van");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setName("");
    setPhone("");
    setEmail("");
    setMessage("");
  };

  return (
    <Box sx={{ bgcolor: "#FDFBF7", minHeight: "100vh", pt: 6, pb: 14 }}>
      <Container maxWidth="xl">
        {/* Page Header */}
        <Box sx={{ borderBottom: "1px solid #E8DEC9", pb: 6, mb: 8 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
            <Sparkles size={16} color="#D97706" />
            <Typography variant="caption" sx={{ fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "#92400E" }}>
              Hỗ Trợ & Kết Nối • Tư Hường Food
            </Typography>
          </Box>

          <Typography
            variant="h2"
            className="font-serif"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "2.3rem", sm: "3.2rem", md: "3.8rem" },
              color: "#1F1A16",
              mb: 2,
            }}
          >
            Kết Nối Cùng Chúng Tôi
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: "#4A3E31",
              fontSize: { xs: "0.95rem", md: "1.1rem" },
              lineHeight: 1.8,
              maxWidth: 780,
            }}
          >
            Bạn cần tư vấn chọn loại mật phù hợp, đặt số lượng lớn làm quà tặng doanh nghiệp hay hỗ trợ đơn hàng? Hãy để lại tin nhắn, đội ngũ của chúng tôi sẽ liên hệ lại ngay.
          </Typography>
        </Box>

        <Grid container spacing={8}>
          {/* Left Column: Contact Form */}
          <Grid size={{ xs: 12, lg: 7 }}>
            <Box
              component="form"
              onSubmit={handleSubmit}
              sx={{
                bgcolor: "#ffffff",
                p: { xs: 3.5, sm: 5 },
                borderRadius: 4,
                border: "1px solid #E8DEC9",
                boxShadow: "0 10px 30px rgba(146, 64, 14, 0.05)",
                display: "flex",
                flexDirection: "column",
                gap: 3,
              }}
            >
              <Box>
                <Typography variant="h5" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", mb: 0.5 }}>
                  Gửi Yêu Cầu Tư Vấn & Đặt Hàng
                </Typography>
                <Typography variant="caption" sx={{ color: "#6B5A47" }}>
                  Chuyên viên Tư Hường Food sẽ liên hệ lại với bạn trong vòng 15 phút.
                </Typography>
              </Box>

              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Họ và tên *"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2.5 } }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Số điện thoại *"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0989308772"
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2.5 } }}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2.5 } }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel>Mục đích liên hệ</InputLabel>
                    <Select
                      value={purpose}
                      label="Mục đích liên hệ"
                      onChange={(e) => setPurpose(e.target.value)}
                      sx={{ borderRadius: 2.5 }}
                    >
                      <MenuItem value="tu-van">Tư vấn chọn loại mật</MenuItem>
                      <MenuItem value="qua-tang">Đặt quà biếu tặng doanh nghiệp</MenuItem>
                      <MenuItem value="don-hang">Hỗ trợ đơn hàng đã đặt</MenuItem>
                      <MenuItem value="dai-ly">Hợp tác đại lý phân phối</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <TextField
                fullWidth
                label="Lời nhắn / Chi tiết yêu cầu"
                multiline
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Nhập loại mật bạn quan tâm, số lượng hoặc câu hỏi cần giải đáp..."
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2.5 } }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                endIcon={<Send size={18} />}
                sx={{
                  bgcolor: "#92400E",
                  color: "#ffffff",
                  fontWeight: 800,
                  py: 1.6,
                  borderRadius: 2.5,
                  fontSize: "0.95rem",
                  "&:hover": { bgcolor: "#78350F" },
                }}
              >
                Gửi Lời Nhắn
              </Button>
            </Box>
          </Grid>

          {/* Right Column: Store Info & Policies */}
          <Grid size={{ xs: 12, lg: 5 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {/* Official Store Info Card */}
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  p: { xs: 3.5, sm: 4.5 },
                  borderRadius: 4,
                  border: "1px solid #E8DEC9",
                }}
              >
                <Typography variant="h5" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", mb: 3 }}>
                  Cửa Hàng Tư Hường Food
                </Typography>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                    <Box sx={{ p: 1.2, bgcolor: "#FAF7F0", color: "#92400E", borderRadius: 2 }}>
                      <MapPin size={22} />
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: "#92400E", textTransform: "uppercase" }}>
                        Địa Chỉ Cửa Hàng:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: "#1F1A16", mt: 0.3 }}>
                        Thôn Dĩnh Cầu, xã Tân Dĩnh, tỉnh Bắc Ninh (vùng giáp ranh Bắc Giang - Bắc Ninh)
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                    <Box sx={{ p: 1.2, bgcolor: "#FAF7F0", color: "#92400E", borderRadius: 2 }}>
                      <Phone size={22} />
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: "#92400E", textTransform: "uppercase" }}>
                        Hotline / Zalo Tư Vấn:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: "#92400E", mt: 0.3, fontSize: "1.05rem" }}>
                        0989308772
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                    <Box sx={{ p: 1.2, bgcolor: "#FAF7F0", color: "#92400E", borderRadius: 2 }}>
                      <Mail size={22} />
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: "#92400E", textTransform: "uppercase" }}>
                        Hộp Thư Điện Tử:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: "#1F1A16", mt: 0.3 }}>
                        nvt5102001@gmail.com
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                    <Box sx={{ p: 1.2, bgcolor: "#FAF7F0", color: "#92400E", borderRadius: 2 }}>
                      <Clock size={22} />
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: "#92400E", textTransform: "uppercase" }}>
                        Giờ Làm Việc:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: "#1F1A16", mt: 0.3 }}>
                        08:00 - 21:00 (Tất cả các ngày trong tuần)
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>

              {/* Policies Card */}
              <Box
                sx={{
                  bgcolor: "#FAF7F0",
                  p: { xs: 3.5, sm: 4.5 },
                  borderRadius: 4,
                  border: "1px solid #E8DEC9",
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#92400E", mb: 2 }}>
                  Chính Sách Hỗ Trợ Độc Quyền:
                </Typography>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                    <ShieldCheck size={20} color="#15803D" style={{ marginTop: 2, flexShrink: 0 }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: "#1F1A16" }}>
                        Chính Sách Đổi Trả 200%:
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#6B5A47", lineHeight: 1.6, display: "block" }}>
                        Hoàn tiền 200% nếu phát hiện mật giả hoặc mật pha đường công nghiệp.
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                    <Truck size={20} color="#92400E" style={{ marginTop: 2, flexShrink: 0 }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: "#1F1A16" }}>
                        Vận Chuyển An Toàn Tuyệt Đối:
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#6B5A47", lineHeight: 1.6, display: "block" }}>
                        Hỗ trợ kiểm tra hàng trước khi thanh toán, bọc chống sốc đa lớp cho chai thủy tinh.
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Success Snackbar */}
      <Snackbar
        open={submitted}
        autoHideDuration={4000}
        onClose={() => setSubmitted(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity="success" sx={{ borderRadius: 2.5, fontWeight: 700 }}>
          Cảm ơn bạn! Yêu cầu đã được gửi đến Tư Hường Food. Chúng tôi sẽ liên hệ lại sớm nhất.
        </Alert>
      </Snackbar>
    </Box>
  );
};
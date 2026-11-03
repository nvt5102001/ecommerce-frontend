import { Box, Container, Typography, Grid } from "@mui/material";
import { ShieldCheck, Award, Truck, HeartHandshake, Phone, Mail, MapPin, Sparkles } from "lucide-react";
import logo from "../assets/images/logo.png";
import { NavLink } from "react-router-dom";

export const FooterApp = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: "#1C1814",
        color: "#E5DCD0",
        borderTop: "1px solid #312A23",
        pt: 10,
        pb: 8,
      }}
    >
      {/* 4 Trust Highlights Strip */}
      <Container maxWidth="xl" sx={{ pb: 8, borderBottom: "1px solid #2E2720" }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
              <Box sx={{ p: 1.5, bgcolor: "#2A231B", color: "#D97706", borderRadius: 3 }}>
                <ShieldCheck size={26} />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#ffffff", mb: 0.5 }}>
                  100% Mật Thô Tự Nhiên
                </Typography>
                <Typography variant="caption" sx={{ color: "#A89C8D", lineHeight: 1.6, display: "block" }}>
                  Mật quay thô tự nhiên, không nấu chín công nghiệp, giữ trọn enzym và khoáng chất quý giá.
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
              <Box sx={{ p: 1.5, bgcolor: "#2A231B", color: "#D97706", borderRadius: 3 }}>
                <Award size={26} />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#ffffff", mb: 0.5 }}>
                  OCOP Đạt Chuẩn
                </Typography>
                <Typography variant="caption" sx={{ color: "#A89C8D", lineHeight: 1.6, display: "block" }}>
                  Thủy phần &lt; 18.5%, kiểm định nghiêm ngặt, tự hào đặc sản vùng rừng núi Sơn Động.
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
              <Box sx={{ p: 1.5, bgcolor: "#2A231B", color: "#D97706", borderRadius: 3 }}>
                <Truck size={26} />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#ffffff", mb: 0.5 }}>
                  Bảo Hành Chai Thủy Tinh
                </Typography>
                <Typography variant="caption" sx={{ color: "#A89C8D", lineHeight: 1.6, display: "block" }}>
                  Bọc chống sốc đa lớp, hỗ trợ kiểm tra hàng trước khi thanh toán, đổi mới ngay nếu bể vỡ.
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
              <Box sx={{ p: 1.5, bgcolor: "#2A231B", color: "#D97706", borderRadius: 3 }}>
                <HeartHandshake size={26} />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#ffffff", mb: 0.5 }}>
                  Cam Kết Hoàn Tiền 200%
                </Typography>
                <Typography variant="caption" sx={{ color: "#A89C8D", lineHeight: 1.6, display: "block" }}>
                  Hoàn tiền 200% nếu phát hiện mật giả hoặc mật pha đường công nghiệp.
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Main Footer Links & Info */}
      <Container maxWidth="xl" sx={{ py: 8 }}>
        <Grid container spacing={6}>
          {/* Brand Info */}
          <Grid size={{ xs: 12, lg: 5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
              <Box
                component="img"
                src={logo}
                alt="Tư Hường Food Logo"
                sx={{ width: 44, height: 44, borderRadius: "50%", border: "2px solid #D97706" }}
              />
              <Box>
                <Typography variant="h5" className="font-serif" sx={{ fontWeight: 800, color: "#ffffff" }}>
                  Tư Hường Food
                </Typography>
                <Typography variant="caption" sx={{ color: "#D97706", fontWeight: 700, letterSpacing: "0.05em" }}>
                  Giọt Mật Tinh Túy Từ Đại Ngàn Sơn Động
                </Typography>
              </Box>
            </Box>

            <Typography variant="body2" sx={{ color: "#A89C8D", lineHeight: 1.8, maxWidth: 450, mb: 3 }}>
              Hành trình gìn giữ những giọt mật tinh túy nhất từ đại ngàn Sơn Động hoang sơ (vùng giáp ranh Bắc Giang - Bắc Ninh). Không nấu chín công nghiệp, không pha tạp, bảo toàn trọn vẹn vi chất dinh dưỡng và hương vị ngọt thanh tự nhiên.
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#D97706" }}>
              <Sparkles size={16} />
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#E5DCD0" }}>
                100% Mật ong rừng nguyên chất đóng chai thủy tinh cao cấp
              </Typography>
            </Box>
          </Grid>

          {/* Navigation Links */}
          <Grid size={{ xs: 6, sm: 3, lg: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#ffffff", mb: 2.5, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Danh Mục
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {[
                { name: "Trang Chủ", path: "/" },
                { name: "Sản Phẩm Đặc Sản", path: "/products" },
                { name: "Về Chúng Tôi", path: "/about" },
                { name: "Liên Hệ Tư Vấn", path: "/contact" },
                { name: "Giỏ Hàng", path: "/carts" },
              ].map((item) => (
                <Typography
                  key={item.path}
                  component={NavLink}
                  to={item.path}
                  variant="body2"
                  sx={{
                    color: "#A89C8D",
                    textDecoration: "none",
                    fontWeight: 500,
                    transition: "color 0.2s",
                    "&:hover": { color: "#D97706" },
                  }}
                >
                  {item.name}
                </Typography>
              ))}
            </Box>
          </Grid>

          {/* Policies & Promises */}
          <Grid size={{ xs: 6, sm: 3, lg: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#ffffff", mb: 2.5, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Chính Sách
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Typography variant="body2" sx={{ color: "#A89C8D" }}>Hoàn tiền 200% mật giả</Typography>
              <Typography variant="body2" sx={{ color: "#A89C8D" }}>Kiểm tra trước khi trả</Typography>
              <Typography variant="body2" sx={{ color: "#A89C8D" }}>Bọc xốp chống va đập</Typography>
              <Typography variant="body2" sx={{ color: "#A89C8D" }}>Bảo hành đổi mới 1-1</Typography>
            </Box>
          </Grid>

          {/* Contact Details */}
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#ffffff", mb: 2.5, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Liên Hệ & Đặt Hàng
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                <MapPin size={18} color="#D97706" style={{ marginTop: 2, flexShrink: 0 }} />
                <Typography variant="body2" sx={{ color: "#A89C8D" }}>
                  Thôn Dĩnh Cầu, xã Tân Dĩnh, tỉnh Bắc Ninh (giáp ranh Bắc Giang - Bắc Ninh)
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Phone size={18} color="#D97706" style={{ flexShrink: 0 }} />
                <Typography
                  component="a"
                  href="tel:0989308772"
                  variant="body2"
                  sx={{ color: "#E5DCD0", fontWeight: 700, textDecoration: "none", "&:hover": { color: "#D97706" } }}
                >
                  0989308772 (Zalo / Hotline)
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Mail size={18} color="#D97706" style={{ flexShrink: 0 }} />
                <Typography variant="body2" sx={{ color: "#A89C8D" }}>
                  nvt5102001@gmail.com
                </Typography>
              </Box>

              <Typography variant="caption" sx={{ color: "#A89C8D", mt: 0.5, display: "block" }}>
                Giờ làm việc: 08:00 - 21:00 (Tất cả các ngày trong tuần)
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Copyright */}
      <Box sx={{ borderTop: "1px solid #2E2720", pt: 4, textAlign: "center" }}>
        <Container maxWidth="xl">
          <Typography variant="caption" sx={{ color: "#786E63" }}>
            © {new Date().getFullYear()} Tư Hường Food. Bản quyền thuộc về Mật Ong Rừng Sơn Động. Giữ trọn tinh hoa đất trời Kinh Bắc.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};
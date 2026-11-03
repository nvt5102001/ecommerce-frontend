import React from "react";
import { Box, Container, Typography, Grid, Button } from "@mui/material";
import { ShieldCheck, Heart, Award, CheckCircle2, ArrowRight, Sparkles, Compass } from "lucide-react";
import { NavLink } from "react-router-dom";

export const AboutUs: React.FC = () => {
  return (
    <Box sx={{ bgcolor: "#FDFBF7", minHeight: "100vh", pt: 6, pb: 14 }}>
      {/* Editorial Hero Header */}
      <Container maxWidth="xl">
        <Box sx={{ maxWidth: 840, mb: 8 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
            <Sparkles size={16} color="#D97706" />
            <Typography variant="caption" sx={{ fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "#92400E" }}>
              Câu Chuyện Thương Hiệu • Tư Hường Food
            </Typography>
          </Box>

          <Typography
            variant="h2"
            className="font-serif"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "2.3rem", sm: "3.2rem", md: "4rem" },
              color: "#1F1A16",
              lineHeight: 1.2,
              mb: 3,
            }}
          >
            Hành Trình Đem Tinh Hoa Rừng Sâu Đến Từng Gian Bếp
          </Typography>

          <Typography variant="body1" sx={{ color: "#4A3E31", fontSize: "1.1rem", lineHeight: 1.8 }}>
            Mỗi giọt mật ong rừng Sơn Động là một kết tinh ngọt lành từ hoa rừng đại ngàn, chắt chiu bởi đôi tay người thợ rừng tâm huyết và sự tử tế trong nghề truyền thống.
          </Typography>
        </Box>

        {/* Feature Split Image & Narrative */}
        <Grid container spacing={6} alignItems="center" sx={{ mb: 12 }}>
          <Grid size={{ xs: 12, lg: 7 }}>
            <Box
              sx={{
                borderRadius: 5,
                overflow: "hidden",
                border: "1px solid #E8DEC9",
                boxShadow: "0 16px 40px rgba(146, 64, 14, 0.08)",
                aspectRatio: "16/10",
                bgcolor: "#FAF7F0",
              }}
            >
              <Box
                component="img"
                src="https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1200&q=80"
                alt="Người thợ rừng thu hoạch mật ong rừng Sơn Động"
                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Box>
          </Grid>

          <Grid size={{ xs: 12, lg: 5 }}>
            <Box sx={{ bgcolor: "#ffffff", p: { xs: 4, sm: 5 }, borderRadius: 4, border: "1px solid #E8DEC9" }}>
              <Typography variant="caption" sx={{ fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "#92400E", display: "block", mb: 1 }}>
                Khởi Nguồn Từ Đất Mẹ
              </Typography>
              <Typography variant="h4" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", mb: 2.5 }}>
                Tâm Huyết Người Làm Nghề Tử Tế
              </Typography>

              <Typography variant="body2" sx={{ color: "#4A3E31", lineHeight: 1.9, mb: 2.5, fontSize: "0.95rem" }}>
                Sinh ra từ niềm tự hào với sản vật quê hương, chúng tôi gắn bó cùng những người thợ rừng Sơn Động cần mẫn. Giữa đại ngàn xanh ngát – nơi thiên nhiên còn giữ vẹn nguyên vẻ hoang sơ, từng bọng mật được chắt chiu gom nhặt theo mùa hoa nở.
              </Typography>

              <Typography variant="body2" sx={{ color: "#4A3E31", lineHeight: 1.9, mb: 3, fontSize: "0.95rem" }}>
                Chúng tôi nói không với việc can thiệp nhiệt hay pha trộn để tăng dung tích. Mật ong Sơn Động khi đến tay bạn là thứ mật mộc mạc nhất: nguyên vẹn bọt khí tự nhiên, đượm mùi cỏ cây và ngọt dịu của đất trời. Không chỉ là một sản phẩm dinh dưỡng, đây là món quà sức khỏe đại diện cho tâm huyết của người làm nghề tử tế.
              </Typography>

              <Button
                component={NavLink}
                to="/products"
                variant="contained"
                endIcon={<ArrowRight size={16} />}
                sx={{
                  bgcolor: "#92400E",
                  color: "#ffffff",
                  fontWeight: 700,
                  px: 3,
                  py: 1.2,
                  borderRadius: 2,
                  "&:hover": { bgcolor: "#78350F" },
                }}
              >
                Khám Phá Sản Phẩm
              </Button>
            </Box>
          </Grid>
        </Grid>

        {/* Cam kết chất lượng Section */}
        <Box
          sx={{
            bgcolor: "#FAF7F0",
            borderRadius: 5,
            p: { xs: 4, md: 8 },
            border: "1px solid #E8DEC9",
            mb: 12,
          }}
        >
          <Box sx={{ textAlign: "center", maxWidth: 700, mx: "auto", mb: 6 }}>
            <Typography variant="caption" sx={{ fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "#92400E", display: "block", mb: 1 }}>
              Cam Kết Vàng
            </Typography>
            <Typography variant="h3" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", mb: 2 }}>
              3 Tiêu Chuẩn Chất Lượng Khắt Khe
            </Typography>
            <Typography variant="body1" sx={{ color: "#6B5A47" }}>
              Tại Tư Hường Food, uy tín được đo bằng sự thuần khiết nguyên bản trong từng giọt mật gửi đến tay khách hàng.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ bgcolor: "#ffffff", p: 4, borderRadius: 3.5, border: "1px solid #E8DEC9", height: "100%" }}>
                <Box sx={{ width: 50, height: 50, borderRadius: 2.5, bgcolor: "#FEF3C7", color: "#D97706", display: "flex", alignItems: "center", justifyContent: "center", mb: 2.5 }}>
                  <ShieldCheck size={26} />
                </Box>
                <Typography variant="h6" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", mb: 1.5 }}>
                  100% Không Pha Trộn
                </Typography>
                <Typography variant="body2" sx={{ color: "#6B5A47", lineHeight: 1.8 }}>
                  100% không pha chế đường, chất tạo màu hay hương liệu tổng hợp. Hoàn tiền 200% nếu phát hiện mật giả.
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ bgcolor: "#ffffff", p: 4, borderRadius: 3.5, border: "1px solid #E8DEC9", height: "100%" }}>
                <Box sx={{ width: 50, height: 50, borderRadius: 2.5, bgcolor: "#FEF3C7", color: "#D97706", display: "flex", alignItems: "center", justifyContent: "center", mb: 2.5 }}>
                  <Compass size={26} />
                </Box>
                <Typography variant="h6" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", mb: 1.5 }}>
                  Thu Hoạch Thuận Tự Nhiên
                </Typography>
                <Typography variant="body2" sx={{ color: "#6B5A47", lineHeight: 1.8 }}>
                  Thu hoạch thuận theo mùa tự nhiên, tôn trọng chu kỳ sinh thái của đàn ong, không khai thác kiệt quệ.
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ bgcolor: "#ffffff", p: 4, borderRadius: 3.5, border: "1px solid #E8DEC9", height: "100%" }}>
                <Box sx={{ width: 50, height: 50, borderRadius: 2.5, bgcolor: "#FEF3C7", color: "#D97706", display: "flex", alignItems: "center", justifyContent: "center", mb: 2.5 }}>
                  <Award size={26} />
                </Box>
                <Typography variant="h6" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", mb: 1.5 }}>
                  Đóng Chai Thủy Tinh An Toàn
                </Typography>
                <Typography variant="body2" sx={{ color: "#6B5A47", lineHeight: 1.8 }}>
                  Đóng chai thủy tinh an toàn, thân thiện với môi trường và đảm bảo vệ sinh an toàn thực phẩm tuyệt đối.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Container>
    </Box>
  );
};

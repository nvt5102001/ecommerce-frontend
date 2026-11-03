import { Box, Typography, Container } from "@mui/material";
import { ShieldCheck, PhoneCall, Award, UserCheck } from "lucide-react";
import { useAuth, ADMIN_EMAIL } from "../context/AuthContext";
import { NavLink } from "react-router-dom";

export const TopBarApp = () => {
  const { isAdmin } = useAuth();

  return (
    <Box
      sx={{
        backgroundColor: "#241F1A",
        color: "#F3EAD8",
        fontSize: "0.75rem",
        py: 1,
        borderBottom: "1px solid #38312A",
        position: "relative",
        zIndex: 60,
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          {/* Trust Value Badges */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, color: "#E5A83B" }}>
              <ShieldCheck size={15} />
              <Typography variant="caption" sx={{ fontWeight: 600, color: "#F3EAD8", display: { xs: "none", sm: "inline" } }}>
                100% Mật thô tự nhiên chưa qua gia nhiệt
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: "#8E8272", display: { xs: "none", sm: "inline" } }}>
              •
            </Typography>
            <Typography variant="caption" sx={{ color: "#D8C9B4", fontWeight: 500 }}>
              Không pha tạp chất | Giữ trọn enzym tự nhiên
            </Typography>

            {isAdmin && (
              <Box
                component={NavLink}
                to="/dashboard"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.6,
                  textDecoration: "none",
                  color: "#ffffff",
                  bgcolor: "#92400E",
                  px: 1.2,
                  py: 0.2,
                  borderRadius: 1.5,
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  "&:hover": { bgcolor: "#78350F" },
                  ml: 1,
                }}
              >
                <UserCheck size={13} />
                <span>Admin ({ADMIN_EMAIL})</span>
              </Box>
            )}
          </Box>

          {/* Hotline & Standards */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2.5 }}>
            <Box
              component="a"
              href="tel:0989308772"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.8,
                color: "#F3EAD8",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: "0.75rem",
                "&:hover": { color: "#E5A83B" },
                transition: "color 0.2s",
              }}
            >
              <PhoneCall size={14} color="#E5A83B" />
              <span>Hotline: 0989308772</span>
            </Box>
            <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 0.6, color: "#D8C9B4" }}>
              <Award size={14} color="#E5A83B" />
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                Đặc Sản Sơn Động Đạt Chuẩn
              </Typography>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

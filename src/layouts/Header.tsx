import {
  Box,
  Typography,
  Container,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Tooltip,
  Button,
  Chip,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import { ShoppingBag, User as UserIcon, Menu as MenuIcon, X as CloseIcon, ShieldCheck, LayoutDashboard, LogOut, MapPin } from "lucide-react";
import logo from "../assets/images/logo.png";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const menus = [
  { name: "Trang chủ", path: "/" },
  { name: "Sản phẩm", path: "/products" },
  { name: "Về chúng tôi", path: "/about" },
  { name: "Liên hệ", path: "/contact" },
];

export const HeaderApp = () => {
  const { isAuthenticated, isAdmin, user, logout, cartCount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleCloseMenu();
    await logout();
    navigate("/auth/login");
  };

  return (
    <Box
      component="header"
      className="glass-nav"
      sx={{
        position: "sticky",
        top: 0,
        width: "100%",
        zIndex: 50,
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            py: 1.5,
            px: { xs: 1, md: 4 },
            height: { xs: 70, md: 80 },
          }}
        >
          {/* Logo & Store Identity */}
          <Box
            component={NavLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              textDecoration: "none",
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="Tư Hường Food Logo"
              sx={{
                width: { xs: 46, md: 54 },
                height: { xs: 46, md: 54 },
                objectFit: "contain",
                borderRadius: "50%",
                boxShadow: "0 2px 8px rgba(146, 64, 14, 0.15)",
                border: "2px solid #E8DEC9",
              }}
            />
            <Box>
              <Typography
                variant="h6"
                className="font-serif"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: "1.15rem", md: "1.45rem" },
                  color: "#1F1A16",
                  letterSpacing: "-0.01em",
                  lineHeight: 1.1,
                }}
              >
                Tư Hường Food
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "#92400E",
                  fontWeight: 700,
                  fontSize: { xs: "0.65rem", md: "0.75rem" },
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  display: "block",
                  mt: 0.2,
                }}
              >
                Mật Ong Rừng Sơn Động
              </Typography>
            </Box>
          </Box>

          {/* Navigation Links (Desktop) */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: 4,
            }}
          >
            {menus.map((menu) => {
              const isActive = location.pathname === menu.path;
              return (
                <Typography
                  component={NavLink}
                  key={menu.path}
                  to={menu.path}
                  sx={{
                    fontWeight: isActive ? 700 : 600,
                    fontSize: "0.95rem",
                    color: isActive ? "#92400E" : "#4A3E31",
                    textDecoration: "none",
                    position: "relative",
                    py: 1,
                    transition: "color 0.2s",
                    "&:hover": { color: "#92400E" },
                    "&::after": isActive
                      ? {
                          content: '""',
                          position: "absolute",
                          bottom: 0,
                          left: "15%",
                          width: "70%",
                          height: "2.5px",
                          bgcolor: "#92400E",
                          borderRadius: "4px",
                        }
                      : {},
                  }}
                >
                  {menu.name}
                </Typography>
              );
            })}
          </Box>

          {/* Action Zone: Admin / User / Cart */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {/* Dashboard Button for Admin */}
            {isAdmin && (
              <Button
                component={NavLink}
                to="/dashboard"
                variant="contained"
                size="small"
                startIcon={<LayoutDashboard size={16} />}
                sx={{
                  display: { xs: "none", sm: "inline-flex" },
                  bgcolor: "#92400E",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  borderRadius: 2,
                  px: 2,
                  py: 0.8,
                  textTransform: "none",
                  boxShadow: "0 4px 12px rgba(146, 64, 14, 0.25)",
                  "&:hover": {
                    bgcolor: "#78350F",
                    transform: "translateY(-1px)",
                  },
                  transition: "all 0.2s",
                }}
              >
                Dashboard
              </Button>
            )}

            {/* User Account Button & Dropdown */}
            {isAuthenticated ? (
              <>
                <Tooltip title={user?.email || "Tài khoản"}>
                  <IconButton
                    onClick={handleOpenMenu}
                    sx={{
                      color: "#92400E",
                      bgcolor: "rgba(146, 64, 14, 0.06)",
                      "&:hover": { bgcolor: "rgba(146, 64, 14, 0.12)" },
                    }}
                  >
                    <UserIcon size={20} />
                  </IconButton>
                </Tooltip>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleCloseMenu}
                  transformOrigin={{ horizontal: "right", vertical: "top" }}
                  anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                  PaperProps={{
                    sx: {
                      borderRadius: 3,
                      boxShadow: "0 10px 28px rgba(31, 26, 22, 0.12)",
                      minWidth: 230,
                      py: 1,
                      border: "1px solid #E8DEC9",
                      bgcolor: "#FFFFFF",
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1.2, borderBottom: "1px solid #F2ECE1" }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#1F1A16" }}>
                      {user?.name || "Khách hàng"}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#6B5A47", wordBreak: "break-all" }}>
                      {user?.email}
                    </Typography>
                  </Box>

                  {isAdmin && (
                    <MenuItem
                      onClick={() => {
                        handleCloseMenu();
                        navigate("/dashboard");
                      }}
                      sx={{
                        gap: 1.5,
                        py: 1.2,
                        fontWeight: 700,
                        color: "#92400E",
                        bgcolor: "#FAF7F0",
                        borderRadius: 2,
                        mx: 1,
                        my: 0.8,
                        "&:hover": { bgcolor: "#F2ECE1" },
                      }}
                    >
                      <LayoutDashboard size={18} />
                      Portal Quản Trị
                      <Chip
                        label="Admin"
                        size="small"
                        sx={{ ml: "auto", height: 20, fontSize: "0.68rem", fontWeight: 800, bgcolor: "#92400E", color: "#fff" }}
                      />
                    </MenuItem>
                  )}

                  <MenuItem
                    onClick={() => {
                      handleCloseMenu();
                      navigate("/orders");
                    }}
                    sx={{ gap: 1.5, py: 1.2, fontWeight: 600, color: "#4A3E31" }}
                  >
                    <ShoppingBag size={18} />
                    Đơn hàng của tôi
                  </MenuItem>

                  <MenuItem
                    onClick={() => {
                      handleCloseMenu();
                      navigate("/addresses");
                    }}
                    sx={{ gap: 1.5, py: 1.2, fontWeight: 600, color: "#4A3E31" }}
                  >
                    <MapPin size={18} />
                    Sổ địa chỉ nhận hàng
                  </MenuItem>

                  <MenuItem
                    onClick={handleLogout}
                    sx={{ gap: 1.5, py: 1.2, color: "#BA1A1A", fontWeight: 600 }}
                  >
                    <LogOut size={18} />
                    Đăng xuất
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Tooltip title="Đăng nhập tài khoản">
                <Button
                  component={NavLink}
                  to="/auth/login"
                  variant="outlined"
                  size="small"
                  startIcon={<UserIcon size={16} />}
                  sx={{
                    color: "#92400E",
                    borderColor: "#D9C4A6",
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    borderRadius: 2,
                    textTransform: "none",
                    px: 1.8,
                    py: 0.6,
                    "&:hover": { borderColor: "#92400E", bgcolor: "#FAF7F0" },
                  }}
                >
                  Đăng nhập
                </Button>
              </Tooltip>
            )}

            {/* Shopping Cart Icon */}
            <Tooltip title="Giỏ hàng">
              <IconButton
                component={NavLink}
                to="/carts"
                sx={{
                  color: "#92400E",
                  bgcolor: "rgba(146, 64, 14, 0.06)",
                  "&:hover": { bgcolor: "rgba(146, 64, 14, 0.12)" },
                }}
              >
                <Badge badgeContent={cartCount} color="error">
                  <ShoppingBag size={20} />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* Mobile Burger Menu Button */}
            <IconButton
              onClick={() => setMobileDrawerOpen(true)}
              sx={{
                display: { xs: "flex", md: "none" },
                color: "#92400E",
              }}
            >
              <MenuIcon size={22} />
            </IconButton>
          </Box>
        </Box>
      </Container>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        PaperProps={{
          sx: { width: 280, p: 2, bgcolor: "#FDFBF7" },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Typography variant="h6" className="font-serif" sx={{ fontWeight: 800, color: "#92400E" }}>
            Tư Hường Food
          </Typography>
          <IconButton onClick={() => setMobileDrawerOpen(false)}>
            <CloseIcon size={20} />
          </IconButton>
        </Box>

        <List>
          {menus.map((menu) => (
            <ListItem key={menu.path} disablePadding>
              <ListItemButton
                component={NavLink}
                to={menu.path}
                onClick={() => setMobileDrawerOpen(false)}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  fontWeight: 700,
                  color: location.pathname === menu.path ? "#92400E" : "#4A3E31",
                  bgcolor: location.pathname === menu.path ? "#FAF7F0" : "transparent",
                }}
              >
                <ListItemText primary={menu.name} primaryTypographyProps={{ fontWeight: 700 }} />
              </ListItemButton>
            </ListItem>
          ))}

          {isAdmin && (
            <ListItem disablePadding>
              <ListItemButton
                component={NavLink}
                to="/dashboard"
                onClick={() => setMobileDrawerOpen(false)}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  color: "#92400E",
                  bgcolor: "#FAF7F0",
                }}
              >
                <ListItemText primary="Portal Quản Trị" primaryTypographyProps={{ fontWeight: 800 }} />
                <Chip label="Admin" size="small" sx={{ bgcolor: "#92400E", color: "#fff", fontWeight: 700 }} />
              </ListItemButton>
            </ListItem>
          )}

          {isAuthenticated ? (
            <ListItem disablePadding>
              <ListItemButton
                onClick={() => {
                  setMobileDrawerOpen(false);
                  handleLogout();
                }}
                sx={{ borderRadius: 2, color: "#BA1A1A" }}
              >
                <ListItemText primary="Đăng xuất" primaryTypographyProps={{ fontWeight: 700 }} />
              </ListItemButton>
            </ListItem>
          ) : (
            <ListItem disablePadding>
              <ListItemButton
                component={NavLink}
                to="/auth/login"
                onClick={() => setMobileDrawerOpen(false)}
                sx={{ borderRadius: 2, bgcolor: "#92400E", color: "#fff", textAlign: "center" }}
              >
                <ListItemText primary="Đăng nhập / Đăng ký" primaryTypographyProps={{ fontWeight: 700 }} />
              </ListItemButton>
            </ListItem>
          )}
        </List>
      </Drawer>
    </Box>
  );
};

import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  IconButton,
  Rating,
} from "@mui/material";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Droplets,
  Award,
  CheckCircle2,
  ShoppingBag,
  Eye,
  Heart,
  Truck,
  RotateCcw,
  Compass,
  Star,
  X as CloseIcon,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { productService, cartService } from "../services";
import type { Product } from "../services";
import { useAuth } from "../context/AuthContext";
import matong from "../assets/images/products/matong.png";

// Fallback high quality Sơn Động artisanal products if DB is empty
const DEFAULT_HONEY_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Mật Ong Hoa Rừng Tự Nhiên Sơn Động",
    price: 320000,
    unit: "Chai Thủy Tinh 500ml",
    origin: "Đại ngàn Sơn Động",
    description:
      "Mật thu hoạch từ đa dạng các loài hoa rừng tự nhiên. Vị ngọt êm, hậu vị thanh, màu hổ phách đẹp mắt. Độ ẩm thấp, sánh đặc tự nhiên, giàu kháng thể và khoáng chất.",
    image: "https://s3.evgcloud.net/dacsantuhuong/mat-ong-template-1.jpg",
    stock: 48,
  },
  {
    id: 2,
    name: "Mật Ong Rừng Sơn Động Thượng Hạng (Chai 1000ml)",
    price: 580000,
    unit: "Chai Thủy Tinh 1000ml",
    origin: "Rừng nguyên sinh Sơn Động",
    description:
      "Chắt chiu từ hoa rừng nở rộ mùa xuân, màu cánh gián tự nhiên, sánh quyện thơm nồng hương hoa dại, giữ trọn enzym sống bồi bổ sức khỏe toàn diện.",
    image: matong,
    stock: 35,
  },
  {
    id: 3,
    name: "Mật Ong Rừng Thô Còn Sáp (Bánh Sáp Ong Tươi)",
    price: 450000,
    unit: "Khối Bánh Tổ 800g",
    origin: "Sơn Động (giáp ranh Bắc Giang - Bắc Ninh)",
    description:
      "Khối sáp mật cắt trực tiếp từ bánh tổ, giữ trọn mật tươi, phấn hoa và keo ong tự nhiên. Nhai trực tiếp miếng sáp để cảm nhận vị mật tan chảy đầu lưỡi, hỗ trợ sát khuẩn vòm họng cực tốt.",
    image:
      "https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1000&q=80",
    stock: 20,
  },
  {
    id: 4,
    name: "Mật Ong Hoa Rừng Ngâm Đông Trùng & Sâm Quý",
    price: 680000,
    unit: "Hũ Thủy Tinh 500ml",
    origin: "Sơn Động",
    description:
      "Sự kết hợp hoàn mỹ giữa mật ong rừng nguyên chất Sơn Động và đông trùng hạ thảo bổ dưỡng, vị ngọt thanh dịu nhẹ, tăng cường sức đề kháng bền vững.",
    image:
      "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=1000&q=80",
    stock: 25,
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, refreshCartCount } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [volumeSelection, setVolumeSelection] = useState<"500ml" | "1000ml">(
    "500ml",
  );
  const [toast, setToast] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await productService.getProducts();
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else {
          setProducts(DEFAULT_HONEY_PRODUCTS);
        }
      } catch (err) {
        console.warn("Using default honey products:", err);
        setProducts(DEFAULT_HONEY_PRODUCTS);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const formatPrice = (val?: number | string) => {
    if (!val) return "0đ";
    const num = typeof val === "number" ? val : parseFloat(val);
    return isNaN(num) ? "0đ" : `${num.toLocaleString("vi-VN")}đ`;
  };

  const handleAddToCart = async (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!isAuthenticated) {
      setToast({
        open: true,
        message: "Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.",
        severity: "error",
      });
      navigate("/auth/login");
      return;
    }

    try {
      const pId = product.product_id || product.id || 1;
      await cartService.addToCart({ productId: Number(pId), quantity: 1 });
      await refreshCartCount();
      setToast({
        open: true,
        message: `Đã thêm "${product.name || product.title}" vào giỏ hàng!`,
        severity: "success",
      });
      if (selectedProduct) setSelectedProduct(null);
    } catch {
      setToast({
        open: true,
        message: "Có lỗi xảy ra khi thêm vào giỏ hàng.",
        severity: "error",
      });
    }
  };

  return (
    <Box sx={{ bgcolor: "#FDFBF7", minHeight: "100vh" }}>
      {/* =========================================================================
          1. HERO SECTION: Giọt Mật Tinh Túy Từ Đại Ngàn Sơn Động
      ========================================================================= */}
      <Box
        className="bg-honeycomb-pattern"
        sx={{
          pt: { xs: 6, md: 10 },
          pb: { xs: 10, md: 14 },
          borderBottom: "1px solid #E8DEC9",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Container maxWidth="xl">
          <Grid container spacing={{ xs: 6, lg: 8 }} alignItems="center">
            {/* Left Narrative Column */}
            <Grid size={{ xs: 12, lg: 7 }}>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
              >
                <Box
                  sx={{
                    p: 0.6,
                    bgcolor: "#FEF3C7",
                    borderRadius: 1.5,
                    color: "#D97706",
                    display: "flex",
                  }}
                >
                  <Sparkles size={16} />
                </Box>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "#92400E",
                  }}
                >
                  Tư Hường Food • Tinh Hoa Đại Ngàn Sơn Động
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: "#8E8272",
                    display: { xs: "none", sm: "inline" },
                  }}
                >
                  • Vụ Mật Tự Nhiên
                </Typography>
              </Box>

              <Typography
                variant="h1"
                className="font-serif"
                sx={{
                  fontSize: { xs: "2.35rem", sm: "3.2rem", md: "4rem" },
                  fontWeight: 800,
                  color: "#1F1A16",
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                  mb: 3,
                }}
              >
                Giọt Mật Tinh Túy Từ Đại Ngàn Sơn Động
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  fontSize: { xs: "1rem", md: "1.15rem" },
                  color: "#4A3E31",
                  lineHeight: 1.7,
                  mb: 4,
                  maxWidth: 620,
                }}
              >
                100% nguyên chất, thu hoạch tự nhiên từ vùng rừng nguyên sinh
                đại ngàn. Hương vị sánh đậm, ngọt thanh chuẩn vị truyền thống
                vùng Kinh Bắc.
              </Typography>

              {/* Action CTA Buttons */}
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 5 }}>
                <Button
                  component={NavLink}
                  to="/products"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight size={18} />}
                  sx={{
                    bgcolor: "#92400E",
                    color: "#ffffff",
                    fontWeight: 800,
                    px: 3.5,
                    py: 1.6,
                    borderRadius: 2.5,
                    textTransform: "uppercase",
                    fontSize: "0.85rem",
                    letterSpacing: "0.05em",
                    boxShadow: "0 6px 20px rgba(146, 64, 14, 0.28)",
                    "&:hover": {
                      bgcolor: "#78350F",
                      transform: "translateY(-1px)",
                    },
                    transition: "all 0.2s",
                  }}
                >
                  Khám Phá Sản Phẩm
                </Button>

                <Button
                  component={NavLink}
                  to="/products"
                  variant="outlined"
                  size="large"
                  sx={{
                    borderColor: "#D9C4A6",
                    color: "#1F1A16",
                    fontWeight: 700,
                    px: 3.5,
                    py: 1.6,
                    borderRadius: 2.5,
                    textTransform: "uppercase",
                    fontSize: "0.85rem",
                    bgcolor: "#ffffff",
                    "&:hover": { bgcolor: "#FAF7F0", borderColor: "#92400E" },
                    transition: "all 0.2s",
                  }}
                >
                  Đặt Hàng Ngay
                </Button>
              </Box>

              {/* Trust Badges Strip */}
              <Box
                sx={{
                  pt: 3.5,
                  borderTop: "1px solid #E8DEC9",
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                  gap: 3,
                }}
              >
                <Box>
                  <Typography
                    variant="h5"
                    className="font-serif"
                    sx={{ fontWeight: 800, color: "#92400E" }}
                  >
                    100%
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#6B5A47", fontWeight: 600 }}
                  >
                    Không pha tạp chất, mật quay thô
                  </Typography>
                </Box>

                <Box>
                  <Typography
                    variant="h5"
                    className="font-serif"
                    sx={{ fontWeight: 800, color: "#92400E" }}
                  >
                    &lt; 18.5%
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#6B5A47", fontWeight: 600 }}
                  >
                    Thủy phần chuẩn, sánh đặc tự nhiên
                  </Typography>
                </Box>

                <Box>
                  <Typography
                    variant="h5"
                    className="font-serif"
                    sx={{ fontWeight: 800, color: "#92400E" }}
                  >
                    200%
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#6B5A47", fontWeight: 600 }}
                  >
                    Bồi thường nếu phát hiện mật giả
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {/* Right Visual Image Column with Floating Spec Badge */}
            <Grid size={{ xs: 12, lg: 5 }}>
              <Box
                sx={{
                  position: "relative",
                  mx: "auto",
                  maxWidth: { xs: 450, lg: "none" },
                }}
              >
                <Box
                  sx={{
                    borderRadius: 5,
                    overflow: "hidden",
                    border: "4px solid #ffffff",
                    boxShadow: "0 24px 48px rgba(146, 64, 14, 0.12)",
                    aspectRatio: "1/1",
                    bgcolor: "#FAF7F0",
                  }}
                >
                  <Box
                    component="img"
                    src="https://s3.evgcloud.net/dacsantuhuong/mat-ong-template-1.jpg"
                    alt="Mật ong rừng Sơn Động Tư Hường Food"
                    sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </Box>

                {/* Floating Authenticity Badge */}
                <Box
                  sx={{
                    position: "absolute",
                    bottom: { xs: -20, sm: -24 },
                    left: { xs: -10, sm: -20 },
                    bgcolor: "rgba(255, 255, 255, 0.95)",
                    backdropFilter: "blur(12px)",
                    p: 2.5,
                    borderRadius: 3.5,
                    border: "1px solid #E8DEC9",
                    boxShadow: "0 12px 32px rgba(31, 26, 22, 0.1)",
                    maxWidth: 290,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 0.5,
                    }}
                  >
                    <Award size={18} color="#D97706" />
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 800, color: "#1F1A16" }}
                    >
                      Mật Hoa Rừng Sơn Động
                    </Typography>
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "#6B5A47", lineHeight: 1.4, display: "block" }}
                  >
                    Vị ngọt thanh dịu nhẹ, sánh vàng óng ả chắt lọc từ đại ngàn
                    Kinh Bắc.
                  </Typography>
                  <Box
                    sx={{
                      mt: 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      color: "#92400E",
                    }}
                  >
                    <CheckCircle2 size={13} color="#15803D" />
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, fontSize: "0.72rem" }}
                    >
                      OCOP Đạt Chuẩn Xuất Khẩu
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* =========================================================================
          2. SECTION: GIÁ TRỊ CỐT LÕI (VALUE PROPOSITION)
      ========================================================================= */}
      <Box
        sx={{
          py: { xs: 10, md: 14 },
          bgcolor: "#FAF7F0",
          borderBottom: "1px solid #E8DEC9",
        }}
      >
        <Container maxWidth="xl">
          <Box sx={{ textAlign: "center", maxWidth: 720, mx: "auto", mb: 8 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#92400E",
                display: "block",
                mb: 1,
              }}
            >
              Giá Trị Cốt Lõi
            </Typography>
            <Typography
              variant="h3"
              className="font-serif"
              sx={{ fontWeight: 800, color: "#1F1A16", mb: 2 }}
            >
              Vì Sao Mật Ong Sơn Động Được Tin Yêu?
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: "#6B5A47", lineHeight: 1.7 }}
            >
              Chúng tôi luôn giữ trọn vẹn sự thuần khiết từ tổ ong nơi đại ngàn
              hoang sơ đến từng gian bếp gia đình bạn.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {/* Value 1 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  p: { xs: 3.5, sm: 4.5 },
                  borderRadius: 4,
                  border: "1px solid #E8DEC9",
                  height: "100%",
                  transition: "all 0.3s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 12px 30px rgba(146, 64, 14, 0.08)",
                    borderColor: "#D97706",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 3,
                    bgcolor: "#FEF3C7",
                    color: "#D97706",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 3,
                  }}
                >
                  <Compass size={28} />
                </Box>
                <Typography
                  variant="h5"
                  className="font-serif"
                  sx={{ fontWeight: 800, color: "#1F1A16", mb: 1.5 }}
                >
                  Chuẩn Nguồn Gốc
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "#6B5A47", lineHeight: 1.8 }}
                >
                  Thu hoạch trực tiếp từ các cánh rừng tự nhiên Sơn Động, nơi
                  thảm thực vật phong phú, hoa rừng đa dạng nở quanh năm.
                </Typography>
              </Box>
            </Grid>

            {/* Value 2 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  p: { xs: 3.5, sm: 4.5 },
                  borderRadius: 4,
                  border: "1px solid #E8DEC9",
                  height: "100%",
                  transition: "all 0.3s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 12px 30px rgba(146, 64, 14, 0.08)",
                    borderColor: "#D97706",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 3,
                    bgcolor: "#FEF3C7",
                    color: "#D97706",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 3,
                  }}
                >
                  <Droplets size={28} />
                </Box>
                <Typography
                  variant="h5"
                  className="font-serif"
                  sx={{ fontWeight: 800, color: "#1F1A16", mb: 1.5 }}
                >
                  Nguyên Chất 100%
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "#6B5A47", lineHeight: 1.8 }}
                >
                  Mật quay thô tự nhiên, không nấu chín công nghiệp, bảo toàn
                  lượng vi chất dinh dưỡng và phấn hoa có sẵn.
                </Typography>
              </Box>
            </Grid>

            {/* Value 3 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  p: { xs: 3.5, sm: 4.5 },
                  borderRadius: 4,
                  border: "1px solid #E8DEC9",
                  height: "100%",
                  transition: "all 0.3s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 12px 30px rgba(146, 64, 14, 0.08)",
                    borderColor: "#D97706",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 3,
                    bgcolor: "#FEF3C7",
                    color: "#D97706",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 3,
                  }}
                >
                  <Sparkles size={28} />
                </Box>
                <Typography
                  variant="h5"
                  className="font-serif"
                  sx={{ fontWeight: 800, color: "#1F1A16", mb: 1.5 }}
                >
                  Đậm Đà Hương Rừng
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "#6B5A47", lineHeight: 1.8 }}
                >
                  Màu sắc vàng óng đến cánh gián tự nhiên, hương thơm dịu nhẹ
                  thoang thoảng của cỏ cây hoa lá hoang dã.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* =========================================================================
          3. SECTION: SẢN PHẨM NỔI BẬT (FEATURED PRODUCTS)
      ========================================================================= */}
      <Box sx={{ py: { xs: 10, md: 14 } }}>
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              mb: 6,
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#92400E",
                  display: "block",
                  mb: 1,
                }}
              >
                Đặc Sản Tuyển Chọn
              </Typography>
              <Typography
                variant="h3"
                className="font-serif"
                sx={{ fontWeight: 800, color: "#1F1A16" }}
              >
                Sản Phẩm Mật Ong Rừng Bán Chạy
              </Typography>
            </Box>

            <Button
              component={NavLink}
              to="/products"
              endIcon={<ArrowRight size={16} />}
              sx={{
                fontWeight: 700,
                color: "#92400E",
                textTransform: "none",
                fontSize: "0.95rem",
              }}
            >
              Xem tất cả ({products.length}) đặc sản
            </Button>
          </Box>

          <Grid container spacing={4}>
            {products.slice(0, 4).map((p) => {
              const pId = p.product_id || p.id;
              const title = p.name || p.title || "Mật Ong Rừng Sơn Động";
              const img = typeof p.image === "string" ? p.image : matong;

              return (
                <Grid key={pId} size={{ xs: 12, sm: 6, lg: 3 }}>
                  <Card
                    elevation={0}
                    className="product-card"
                    sx={{
                      borderRadius: 4,
                      bgcolor: "#ffffff",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        position: "relative",
                        bgcolor: "#FAF7F0",
                        overflow: "hidden",
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={img}
                        alt={title}
                        onError={(e: any) => {
                          e.currentTarget.src = matong;
                        }}
                        sx={{
                          height: 250,
                          objectFit: "cover",
                          transition: "transform 0.4s",
                          "&:hover": { transform: "scale(1.05)" },
                        }}
                      />
                      <Chip
                        label="100% Nguyên chất"
                        size="small"
                        sx={{
                          position: "absolute",
                          top: 12,
                          left: 12,
                          bgcolor: "rgba(255,255,255,0.9)",
                          backdropFilter: "blur(4px)",
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          color: "#92400E",
                        }}
                      />
                    </Box>

                    <CardContent
                      sx={{
                        p: 3,
                        flexGrow: 1,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{
                            color: "#8E8272",
                            fontWeight: 600,
                            display: "block",
                            mb: 0.5,
                          }}
                        >
                          {p.origin || "Sơn Động"} •{" "}
                          {p.unit || "Chai thủy tinh"}
                        </Typography>
                        <Typography
                          variant="h6"
                          className="font-serif"
                          sx={{
                            fontWeight: 700,
                            color: "#1F1A16",
                            mb: 1,
                            fontSize: "1.1rem",
                            lineHeight: 1.35,
                            minHeight: 46,
                          }}
                        >
                          {title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: "#6B5A47",
                            fontSize: "0.85rem",
                            mb: 2,
                            lineClamp: 2,
                            display: "-webkit-box",
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {p.description ||
                            "Hương vị mật ong tự nhiên, ngọt thanh chuẩn vị truyền thống."}
                        </Typography>
                      </Box>

                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            mb: 2,
                          }}
                        >
                          <Typography
                            variant="h6"
                            sx={{ fontWeight: 800, color: "#92400E" }}
                          >
                            {formatPrice(p.price)}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "#15803D", fontWeight: 700 }}
                          >
                            Còn hàng
                          </Typography>
                        </Box>

                        <Box sx={{ display: "flex", gap: 1 }}>
                          <Button
                            fullWidth
                            variant="contained"
                            startIcon={<ShoppingBag size={16} />}
                            onClick={(e) => handleAddToCart(p, e)}
                            sx={{
                              bgcolor: "#92400E",
                              color: "#fff",
                              fontWeight: 700,
                              borderRadius: 2,
                              py: 1,
                              "&:hover": { bgcolor: "#78350F" },
                            }}
                          >
                            Chọn Mua
                          </Button>
                          <IconButton
                            onClick={() => setSelectedProduct(p)}
                            sx={{
                              border: "1px solid #E8DEC9",
                              borderRadius: 2,
                              color: "#92400E",
                              "&:hover": { bgcolor: "#FAF7F0" },
                            }}
                          >
                            <Eye size={18} />
                          </IconButton>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Container>
      </Box>

      {/* =========================================================================
          4. SECTION: Ý KIẾN KHÁCH HÀNG (TESTIMONIALS)
      ========================================================================= */}
      <Box
        sx={{
          py: { xs: 10, md: 14 },
          bgcolor: "#FAF7F0",
          borderTop: "1px solid #E8DEC9",
        }}
      >
        <Container maxWidth="xl">
          <Box sx={{ textAlign: "center", maxWidth: 650, mx: "auto", mb: 8 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#92400E",
                display: "block",
                mb: 1,
              }}
            >
              Đánh Giá Thực Tế
            </Typography>
            <Typography
              variant="h3"
              className="font-serif"
              sx={{ fontWeight: 800, color: "#1F1A16", mb: 2 }}
            >
              Ý Kiến Khách Hàng
            </Typography>
            <Typography variant="body1" sx={{ color: "#6B5A47" }}>
              Sự hài lòng và an tâm của hàng ngàn gia đình chính là động lực để
              Tư Hường Food gìn giữ chất lượng thật.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {/* Review 1 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  p: 4,
                  borderRadius: 4,
                  border: "1px solid #E8DEC9",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Rating
                    value={5}
                    readOnly
                    size="small"
                    sx={{ color: "#D97706", mb: 2 }}
                  />
                  <Typography
                    variant="body1"
                    sx={{
                      color: "#241F1A",
                      lineHeight: 1.8,
                      fontStyle: "italic",
                      mb: 3,
                    }}
                  >
                    "Mật ong sánh đặc, mở nắp ra là ngửi thấy mùi thơm hoa rừng
                    rất rõ, không bị ngọt gắt như mật nuôi đường ngoài chợ. Tôi
                    pha nước ấm uống mỗi sáng thấy rất êm họng."
                  </Typography>
                </Box>
                <Box sx={{ pt: 2, borderTop: "1px solid #F2ECE1" }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 800, color: "#92400E" }}
                  >
                    Chị Mai Lan
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#8E8272" }}>
                    Khách hàng tại Hà Nội
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {/* Review 2 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  p: 4,
                  borderRadius: 4,
                  border: "1px solid #E8DEC9",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Rating
                    value={5}
                    readOnly
                    size="small"
                    sx={{ color: "#D97706", mb: 2 }}
                  />
                  <Typography
                    variant="body1"
                    sx={{
                      color: "#241F1A",
                      lineHeight: 1.8,
                      fontStyle: "italic",
                      mb: 3,
                    }}
                  >
                    "Gia đình tôi dùng mật ong này quanh năm để ngâm đông trùng
                    hạ thảo và chanh đào. Mật để cả mùa đông cũng không hề bị
                    đóng đường hạt cát dưới đáy chai. Rất yên tâm."
                  </Typography>
                </Box>
                <Box sx={{ pt: 2, borderTop: "1px solid #F2ECE1" }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 800, color: "#92400E" }}
                  >
                    Anh Tuấn Kiệt
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#8E8272" }}>
                    Khách hàng tại Bắc Ninh
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {/* Review 3 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  p: 4,
                  borderRadius: 4,
                  border: "1px solid #E8DEC9",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Rating
                    value={5}
                    readOnly
                    size="small"
                    sx={{ color: "#D97706", mb: 2 }}
                  />
                  <Typography
                    variant="body1"
                    sx={{
                      color: "#241F1A",
                      lineHeight: 1.8,
                      fontStyle: "italic",
                      mb: 3,
                    }}
                  >
                    "Đóng gói chai thủy tinh rất cẩn thận, nhãn mác mộc mạc và
                    sang trọng. Mình mua làm quà biếu đối tác dịp lễ, ai nhận
                    cũng khen ngon và hỏi địa chỉ mua."
                  </Typography>
                </Box>
                <Box sx={{ pt: 2, borderTop: "1px solid #F2ECE1" }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 800, color: "#92400E" }}
                  >
                    Chị Thu Hằng
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#8E8272" }}>
                    Khách hàng tại TP. Hồ Chí Minh
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* =========================================================================
          5. PRODUCT DETAIL MODAL
      ========================================================================= */}
      <Dialog
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, p: 1, bgcolor: "#FDFBF7" } }}
      >
        {selectedProduct && (
          <>
            <DialogTitle
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography
                variant="h6"
                className="font-serif"
                sx={{ fontWeight: 800, color: "#1F1A16" }}
              >
                {selectedProduct.name || selectedProduct.title}
              </Typography>
              <IconButton onClick={() => setSelectedProduct(null)}>
                <CloseIcon size={20} />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 5 }}>
                  <Box
                    component="img"
                    src={
                      typeof selectedProduct.image === "string"
                        ? selectedProduct.image
                        : matong
                    }
                    alt={selectedProduct.name}
                    sx={{
                      width: "100%",
                      borderRadius: 3,
                      objectFit: "cover",
                      height: 320,
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 7 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 1,
                    }}
                  >
                    <Chip
                      label="100% Nguyên Chất"
                      size="small"
                      sx={{
                        bgcolor: "#FEF3C7",
                        color: "#92400E",
                        fontWeight: 700,
                      }}
                    />
                    <Chip
                      label="Đại Ngàn Sơn Động"
                      size="small"
                      sx={{
                        bgcolor: "#E8DEC9",
                        color: "#4A3E31",
                        fontWeight: 600,
                      }}
                    />
                  </Box>

                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 800, color: "#92400E", my: 1.5 }}
                  >
                    {formatPrice(selectedProduct.price)}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ color: "#4A3E31", lineHeight: 1.8, mb: 3 }}
                  >
                    {selectedProduct.description ||
                      "Mật thu hoạch từ đa dạng các loài hoa rừng tự nhiên. Vị ngọt êm, hậu vị thanh, màu hổ phách đẹp mắt. Độ ẩm thấp, sánh đặc tự nhiên, giàu kháng thể và khoáng chất."}
                  </Typography>

                  <Box
                    sx={{
                      p: 2,
                      bgcolor: "#FAF7F0",
                      borderRadius: 2.5,
                      mb: 3,
                      border: "1px solid #E8DEC9",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 800,
                        color: "#92400E",
                        textTransform: "uppercase",
                        display: "block",
                        mb: 0.5,
                      }}
                    >
                      Hướng Dẫn Bảo Quản:
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#6B5A47" }}>
                      Để nơi thoáng mát, tránh ánh nắng trực tiếp, không cần bảo
                      quản trong tủ lạnh để tránh mật kết tinh cơ học.
                    </Typography>
                  </Box>

                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    startIcon={<ShoppingBag size={18} />}
                    onClick={(e) => handleAddToCart(selectedProduct, e)}
                    sx={{
                      bgcolor: "#92400E",
                      color: "#fff",
                      fontWeight: 800,
                      py: 1.5,
                      borderRadius: 2.5,
                      "&:hover": { bgcolor: "#78350F" },
                    }}
                  >
                    Thêm Vào Giỏ Hàng
                  </Button>
                </Grid>
              </Grid>
            </DialogContent>
          </>
        )}
      </Dialog>

      {/* Global Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          sx={{ borderRadius: 2.5, fontWeight: 700 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  CircularProgress,
  Snackbar,
  Alert,
  Card,
  CardMedia,
  CardContent,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import {
  Search,
  SlidersHorizontal,
  Eye,
  ShoppingBag,
  Sparkles,
  Droplets,
  ShieldCheck,
  Award,
  CheckCircle2,
  X as CloseIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { productService, cartService } from "../../services";
import type { Product } from "../../services";
import { useAuth } from "../../context/AuthContext";
import matong from "../../assets/images/products/matong.png";

// Dedicated Sơn Động honey catalog with full copywriting specs
const DETAILED_PRODUCTS: Product[] = [
  {
    id: 1,
    product_id: 1,
    name: "Mật Ong Hoa Rừng Tự Nhiên Sơn Động (Chai Thủy Tinh 500ml)",
    price: 320000,
    unit: "Chai Thủy Tinh 500ml",
    origin: "Đại ngàn Sơn Động",
    description:
      "Mật thu hoạch từ đa dạng các loài hoa rừng tự nhiên. Vị ngọt êm, hậu vị thanh, màu hổ phách đẹp mắt. Độ ẩm thấp, sánh đặc tự nhiên, giàu kháng thể và khoáng chất.",
    image: "https://s3.evgcloud.net/dacsantuhuong/mat-ong-template-1.jpg",
    stock: 45,
  },
  {
    id: 2,
    product_id: 2,
    name: "Mật Ong Hoa Rừng Tự Nhiên Sơn Động (Chai Thủy Tinh 1000ml)",
    price: 580000,
    unit: "Chai Thủy Tinh 1000ml",
    origin: "Đại ngàn Sơn Động",
    description:
      "Mật thu hoạch từ đa dạng các loài hoa rừng tự nhiên dung tích 1000ml tiết kiệm cho gia đình. Vị ngọt êm, hậu vị thanh, màu hổ phách đẹp mắt, giàu enzym kháng thể.",
    image: matong,
    stock: 30,
  },
  {
    id: 3,
    product_id: 3,
    name: "Mật Ong Rừng Thô Còn Sáp (Bánh Sáp Ong Tươi)",
    price: 450000,
    unit: "Khối Bánh Tổ 800g",
    origin: "Sơn Động",
    description:
      "Khối sáp mật cắt trực tiếp từ bánh tổ, giữ trọn mật tươi, phấn hoa và keo ong tự nhiên. Nhai trực tiếp miếng sáp để cảm nhận vị mật tan chảy đầu lưỡi, hỗ trợ sát khuẩn vòm họng cực tốt.",
    image:
      "https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1000&q=80",
    stock: 22,
  },
  {
    id: 4,
    product_id: 4,
    name: "Mật Ong Rừng Sơn Động Ngâm Đông Trùng Hạ Thảo",
    price: 680000,
    unit: "Hũ Thủy Tinh 500ml",
    origin: "Sơn Động",
    description:
      "Bồi bổ sức khỏe toàn diện, kết hợp mật ong thô nguyên chất và sợi đông trùng hạ thảo thượng hạng, giúp ngủ ngon, bồi bổ khí huyết và tăng cường miễn dịch.",
    image:
      "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=1000&q=80",
    stock: 18,
  },
];

const CATEGORIES = [
  { id: "all", label: "Tất cả đặc sản" },
  { id: "hoa-rung", label: "Mật Ong Hoa Rừng" },
  { id: "con-sap", label: "Mật Ong Còn Sáp" },
  { id: "thuong-hang", label: "Mật Thượng Hạng" },
];

export const ProductListing: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, refreshCartCount } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("default");

  // Selected Product Modal & Options
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [selectedVolume, setSelectedVolume] = useState<string>("500ml");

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
          const merged = [...data];
          setProducts(merged);
        } else {
          setProducts(DETAILED_PRODUCTS);
        }
      } catch (err) {
        console.warn("Using detailed products fallback:", err);
        setProducts(DETAILED_PRODUCTS);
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
      if (detailProduct) setDetailProduct(null);
    } catch {
      setToast({
        open: true,
        message: "Có lỗi khi thêm vào giỏ hàng.",
        severity: "error",
      });
    }
  };

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const name = (p.name || p.title || "").toLowerCase();
        const desc = (p.description || "").toLowerCase();
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery = q === "" || name.includes(q) || desc.includes(q);

        let matchesCat = true;
        if (selectedCategory === "hoa-rung") {
          matchesCat = name.includes("hoa rừng");
        } else if (selectedCategory === "con-sap") {
          matchesCat = name.includes("sáp") || desc.includes("bánh tổ");
        } else if (selectedCategory === "thuong-hang") {
          matchesCat =
            name.includes("1000ml") ||
            name.includes("đông trùng") ||
            name.includes("thượng hạng");
        }

        return matchesQuery && matchesCat;
      })
      .sort((a, b) => {
        const priceA = Number(a.price) || 0;
        const priceB = Number(b.price) || 0;
        if (sortBy === "price-asc") return priceA - priceB;
        if (sortBy === "price-desc") return priceB - priceA;
        return 0;
      });
  }, [products, searchQuery, selectedCategory, sortBy]);

  return (
    <Box sx={{ bgcolor: "#FDFBF7", minHeight: "100vh", pt: 6, pb: 14 }}>
      <Container maxWidth="xl">
        {/* Header Section with Copywriting */}
        <Box sx={{ borderBottom: "1px solid #E8DEC9", pb: 6, mb: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
            <Sparkles size={16} color="#D97706" />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#92400E",
              }}
            >
              Danh Mục Đặc Sản • Tư Hường Food
            </Typography>
          </Box>

          <Typography
            variant="h2"
            className="font-serif"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "2.2rem", md: "3.2rem" },
              color: "#1F1A16",
              mb: 2,
            }}
          >
            Đặc Sản Mật Ong Rừng Sơn Động
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: "#4A3E31",
              fontSize: { xs: "0.95rem", md: "1.1rem" },
              lineHeight: 1.8,
              maxWidth: 820,
              fontStyle: "italic",
            }}
          >
            “Mỗi chai mật là sự kết tinh của hàng vạn chuyến bay thu phấn của
            đàn ong rừng Sơn Động. Chúng tôi gìn giữ trọn vẹn sự thuần khiết từ
            tổ ong đến bàn ăn của gia đình bạn.”
          </Typography>
        </Box>

        {/* Categories & Filter Bar */}
        <Box
          sx={{
            mb: 6,
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 3,
            justifyContent: "space-between",
            alignItems: { xs: "stretch", md: "center" },
          }}
        >
          {/* Category Chips */}
          <Box sx={{ display: "flex", gap: 1.5, overflowX: "auto", pb: 1 }}>
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat.id}
                label={cat.label}
                onClick={() => setSelectedCategory(cat.id)}
                sx={{
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  px: 1.5,
                  py: 2.2,
                  borderRadius: 2.5,
                  cursor: "pointer",
                  bgcolor: selectedCategory === cat.id ? "#92400E" : "#ffffff",
                  color: selectedCategory === cat.id ? "#ffffff" : "#4A3E31",
                  border: "1px solid",
                  borderColor:
                    selectedCategory === cat.id ? "#92400E" : "#E8DEC9",
                  "&:hover": {
                    bgcolor:
                      selectedCategory === cat.id ? "#78350F" : "#FAF7F0",
                  },
                }}
              />
            ))}
          </Box>

          {/* Search & Sort Controls */}
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <TextField
              size="small"
              placeholder="Tìm kiếm loại mật..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} color="#8E8272" />
                  </InputAdornment>
                ),
                sx: {
                  borderRadius: 2.5,
                  bgcolor: "#ffffff",
                  border: "1px solid #E8DEC9",
                },
              }}
            />

            <FormControl size="small" sx={{ minWidth: 170 }}>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                sx={{
                  borderRadius: 2.5,
                  bgcolor: "#ffffff",
                  border: "1px solid #E8DEC9",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                }}
              >
                <MenuItem value="default">Sắp xếp: Mặc định</MenuItem>
                <MenuItem value="price-asc">Giá: Thấp đến Cao</MenuItem>
                <MenuItem value="price-desc">Giá: Cao đến Thấp</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        {/* Product Grid */}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
            <CircularProgress sx={{ color: "#92400E" }} />
          </Box>
        ) : filteredProducts.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 12,
              bgcolor: "#FAF7F0",
              borderRadius: 4,
              border: "1px solid #E8DEC9",
            }}
          >
            <Typography
              variant="h6"
              className="font-serif"
              sx={{ color: "#1F1A16", mb: 1 }}
            >
              Không tìm thấy sản phẩm phù hợp
            </Typography>
            <Typography variant="body2" sx={{ color: "#6B5A47" }}>
              Vui lòng thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={4}>
            {filteredProducts.map((p) => {
              const pId = p.product_id || p.id;
              const title = p.name || p.title || "Mật Ong Rừng Sơn Động";
              const img = typeof p.image === "string" ? p.image : matong;

              return (
                <Grid key={pId} size={{ xs: 12, sm: 6, lg: 4 }}>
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
                          height: 270,
                          objectFit: "cover",
                          transition: "transform 0.4s",
                          "&:hover": { transform: "scale(1.04)" },
                        }}
                      />
                      <Chip
                        label={p.origin || "Đại ngàn Sơn Động"}
                        size="small"
                        sx={{
                          position: "absolute",
                          top: 12,
                          left: 12,
                          bgcolor: "rgba(255,255,255,0.92)",
                          backdropFilter: "blur(4px)",
                          fontWeight: 700,
                          fontSize: "0.72rem",
                          color: "#92400E",
                        }}
                      />
                    </Box>

                    <CardContent
                      sx={{
                        p: 3.5,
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
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            display: "block",
                            mb: 0.5,
                          }}
                        >
                          {p.unit || "Chai Thủy Tinh"}
                        </Typography>
                        <Typography
                          variant="h5"
                          className="font-serif"
                          sx={{
                            fontWeight: 800,
                            color: "#1F1A16",
                            mb: 1.5,
                            fontSize: "1.2rem",
                            lineHeight: 1.35,
                          }}
                        >
                          {title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: "#6B5A47",
                            lineHeight: 1.7,
                            mb: 3,
                            display: "-webkit-box",
                            WebkitBoxOrient: "vertical",
                            WebkitLineClamp: 3,
                            overflow: "hidden",
                          }}
                        >
                          {p.description}
                        </Typography>
                      </Box>

                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            mb: 2.5,
                          }}
                        >
                          <Typography
                            variant="h5"
                            sx={{ fontWeight: 800, color: "#92400E" }}
                          >
                            {formatPrice(p.price)}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "#15803D", fontWeight: 700 }}
                          >
                            Có sẵn tại cửa hàng
                          </Typography>
                        </Box>

                        <Box sx={{ display: "flex", gap: 1.5 }}>
                          <Button
                            fullWidth
                            variant="contained"
                            startIcon={<ShoppingBag size={18} />}
                            onClick={(e) => handleAddToCart(p, e)}
                            sx={{
                              bgcolor: "#92400E",
                              color: "#ffffff",
                              fontWeight: 700,
                              borderRadius: 2.5,
                              py: 1.2,
                              "&:hover": { bgcolor: "#78350F" },
                            }}
                          >
                            Chọn Mua
                          </Button>
                          <IconButton
                            onClick={() => setDetailProduct(p)}
                            sx={{
                              border: "1px solid #E8DEC9",
                              borderRadius: 2.5,
                              color: "#92400E",
                              px: 1.5,
                              "&:hover": {
                                bgcolor: "#FAF7F0",
                                borderColor: "#92400E",
                              },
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
        )}
      </Container>

      {/* =========================================================================
          DETAILED PRODUCT SPECIFICATION MODAL
      ========================================================================= */}
      <Dialog
        open={Boolean(detailProduct)}
        onClose={() => setDetailProduct(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, p: 1, bgcolor: "#FDFBF7" } }}
      >
        {detailProduct && (
          <>
            <DialogTitle
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pb: 1,
              }}
            >
              <Box>
                <Typography
                  variant="h5"
                  className="font-serif"
                  sx={{ fontWeight: 800, color: "#1F1A16" }}
                >
                  {detailProduct.name || detailProduct.title}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "#92400E", fontWeight: 700 }}
                >
                  Đặc sản chính gốc Sơn Động (giáp ranh Bắc Giang - Bắc Ninh)
                </Typography>
              </Box>
              <IconButton onClick={() => setDetailProduct(null)}>
                <CloseIcon size={20} />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ pt: 3 }}>
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 5 }}>
                  <Box
                    component="img"
                    src={
                      typeof detailProduct.image === "string"
                        ? detailProduct.image
                        : matong
                    }
                    alt={detailProduct.name}
                    sx={{
                      width: "100%",
                      borderRadius: 3,
                      objectFit: "cover",
                      height: 360,
                      border: "1px solid #E8DEC9",
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 7 }}>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 800, color: "#92400E", mb: 2 }}
                  >
                    {formatPrice(detailProduct.price)}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ color: "#4A3E31", lineHeight: 1.8, mb: 3 }}
                  >
                    {detailProduct.description}
                  </Typography>

                  {/* Product Specific Specs */}
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                      mb: 3,
                    }}
                  >
                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: "#FAF7F0",
                        borderRadius: 2,
                        border: "1px solid #E8DEC9",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 800,
                          color: "#92400E",
                          display: "block",
                        }}
                      >
                        Đặc tính:
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#6B5A47" }}>
                        Độ ẩm thấp (&lt; 18.5%), sánh đặc tự nhiên, giàu kháng
                        thể và khoáng chất quý giá.
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: "#FAF7F0",
                        borderRadius: 2,
                        border: "1px solid #E8DEC9",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 800,
                          color: "#92400E",
                          display: "block",
                        }}
                      >
                        Công dụng:
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#6B5A47" }}>
                        Bồi bổ sức khỏe, tăng cường đề kháng, pha trà thảo mộc,
                        ngâm chanh đào và chế biến món ăn.
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: "#FAF7F0",
                        borderRadius: 2,
                        border: "1px solid #E8DEC9",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 800,
                          color: "#92400E",
                          display: "block",
                        }}
                      >
                        Hướng dẫn bảo quản:
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#6B5A47" }}>
                        Để nơi thoáng mát, tránh ánh nắng trực tiếp, không cần
                        bảo quản trong tủ lạnh để tránh mật kết tinh cơ học.
                      </Typography>
                    </Box>
                  </Box>

                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    startIcon={<ShoppingBag size={18} />}
                    onClick={(e) => handleAddToCart(detailProduct, e)}
                    sx={{
                      bgcolor: "#92400E",
                      color: "#fff",
                      fontWeight: 800,
                      py: 1.5,
                      borderRadius: 2.5,
                      "&:hover": { bgcolor: "#78350F" },
                    }}
                  >
                    Thêm Vào Giỏ Hàng Ngay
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

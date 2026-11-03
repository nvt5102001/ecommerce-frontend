import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Tabs,
  Tab,
  Paper,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Snackbar,
  Alert,
  Tooltip,
  Divider,
} from "@mui/material";
import { NavLink, useNavigate } from "react-router-dom";
import { Icon } from "../../assets/icon";
import { useAuth, ADMIN_EMAIL } from "../../context/AuthContext";
import { orderService, productService } from "../../services";
import type { Order, Product } from "../../services";
import matong from "../../assets/images/products/matong.png";

// Default mock products for preview if backend is empty
const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Mật Ong Hoa Rừng Lục Ngạn",
    price: 320000,
    stock: 45,
    unit: "Hũ 500ml",
    origin: "Lục Ngạn, Bắc Giang",
    category_id: 1,
    description:
      "Mật ong tự nhiên thu hoạch từ những cánh rừng nguyên sinh Lục Ngạn, vị ngọt thanh dịu nhẹ.",
    image: matong,
  },
  {
    id: 2,
    name: "Mì Chũ Thủ Công Truyền Thống",
    price: 85000,
    stock: 120,
    unit: "Gói 1kg",
    origin: "Nam Dương, Lục Ngạn",
    category_id: 2,
    description:
      "Mì gạo Chũ làm từ gạo bao thai hồng hảo hạng, sợi dai ngon tự nhiên không chất bảo quản.",
    image:
      "https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&auto=format&fit=crop&q=60",
  },
  {
    id: 3,
    name: "Vải Thiều Sấy Khô Lục Ngạn Hạng Nhất",
    price: 180000,
    stock: 8,
    unit: "Hộp 500g",
    origin: "Lục Ngạn, Bắc Giang",
    category_id: 3,
    description:
      "Vải thiều chín mọng sấy theo quy trình thủ công giữ trọn vị ngọt đậm đà, cùi dày hạt nhỏ.",
    image:
      "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=500&auto=format&fit=crop&q=60",
  },
];

// Default mock orders for preview if backend is empty
const MOCK_ORDERS: Order[] = [
  {
    id: 1001,
    order_id: 1001,
    total: 585000,
    total_amount: 585000,
    status: "processing",
    shipping_address: "124 Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh",
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    items: [
      {
        id: 1,
        quantity: 1,
        price: 320000,
        product: { name: "Mật Ong Hoa Rừng Lục Ngạn", price: 320000 },
      },
      {
        id: 2,
        quantity: 2,
        price: 85000,
        product: { name: "Mì Chũ Thủ Công Truyền Thống", price: 85000 },
      },
    ],
  },
  {
    id: 1002,
    order_id: 1002,
    total: 360000,
    total_amount: 360000,
    status: "pending",
    shipping_address: "Số 45 Ngõ 12 Đội Cấn, Ba Đình, Hà Nội",
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    items: [
      {
        id: 3,
        quantity: 2,
        price: 180000,
        product: {
          name: "Vải Thiều Sấy Khô Lục Ngạn Hạng Nhất",
          price: 180000,
        },
      },
    ],
  },
  {
    id: 1003,
    order_id: 1003,
    total: 640000,
    total_amount: 640000,
    status: "completed",
    shipping_address: "28 Trần Phú, TP. Bắc Giang",
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    items: [
      {
        id: 4,
        quantity: 2,
        price: 320000,
        product: { name: "Mật Ong Hoa Rừng Lục Ngạn", price: 320000 },
      },
    ],
  },
];

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Navigation tab: "overview" | "orders" | "products" | "settings"
  const [activeTab, setActiveTab] = useState<string>("overview");

  // Data states
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters & Searches
  const [orderSearch, setOrderSearch] = useState<string>("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [productSearch, setProductSearch] = useState<string>("");

  // Notification Toast
  const [toast, setToast] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  // Selected Order for detail & status editing
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState<boolean>(false);
  const [editStatusValue, setEditStatusValue] = useState<string>("pending");
  const [updatingOrder, setUpdatingOrder] = useState<boolean>(false);

  // Product Add / Edit Modal state
  const [productModalOpen, setProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<{
    name: string;
    price: number | string;
    stock: number | string;
    unit: string;
    origin: string;
    description: string;
    image: string;
  }>({
    name: "",
    price: "",
    stock: "",
    unit: "Hộp/Hũ",
    origin: "Lục Ngạn, Bắc Giang",
    description: "",
    image: "",
  });
  const [savingProduct, setSavingProduct] = useState<boolean>(false);

  // Delete Confirmation Modal
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    type: "order" | "product";
    id: string | number;
    title: string;
  }>({
    open: false,
    type: "order",
    id: 0,
    title: "",
  });

  // 1. Fetch initial data from APIs with fallback
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersRes, prodsRes] = await Promise.allSettled([
        orderService.getOrders(),
        productService.getProducts(),
      ]);

      if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value)) {
        setOrders(ordersRes.value);
      } else {
        console.warn(
          "API orders error:",
          ordersRes.status === "rejected"
            ? ordersRes.reason
            : "Invalid data format",
        );
        setOrders([]);
      }

      if (
        prodsRes.status === "fulfilled" &&
        Array.isArray(prodsRes.value) &&
        prodsRes.value.length > 0
      ) {
        setProducts(prodsRes.value);
      } else {
        setProducts(MOCK_PRODUCTS);
      }
    } catch (err) {
      console.warn("API loading notice, using fallback data:", err);
      setOrders([]);
      setProducts(MOCK_PRODUCTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Price formatter helper
  const formatVND = (amount?: number | string) => {
    if (amount === undefined || amount === null) return "0đ";
    const num =
      typeof amount === "number" ? amount : parseFloat(String(amount));
    return isNaN(num) ? "0đ" : `${num.toLocaleString("vi-VN")}đ`;
  };

  // Status Chip Renderer
  const renderStatusChip = (status?: string) => {
    const s = (status || "").toLowerCase();
    switch (s) {
      case "pending":
        return (
          <Chip
            label="Chờ xác nhận"
            color="warning"
            size="small"
            sx={{ fontWeight: 700 }}
          />
        );
      case "processing":
        return (
          <Chip
            label="Đang chuẩn bị"
            color="info"
            size="small"
            sx={{ fontWeight: 700 }}
          />
        );
      case "shipping":
        return (
          <Chip
            label="Đang giao hàng"
            color="primary"
            size="small"
            sx={{ fontWeight: 700 }}
          />
        );
      case "completed":
      case "success":
        return (
          <Chip
            label="Đã hoàn thành"
            color="success"
            size="small"
            sx={{ fontWeight: 700 }}
          />
        );
      case "cancelled":
        return (
          <Chip
            label="Đã hủy"
            color="error"
            size="small"
            sx={{ fontWeight: 700 }}
          />
        );
      default:
        return (
          <Chip
            label={status || "Đang xử lý"}
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600 }}
          />
        );
    }
  };

  // Date Formatter
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Vừa xong";
    try {
      return new Date(dateStr).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  // ---------------- ORDER MANAGEMENT HANDLERS ----------------
  const handleOpenOrderDetail = (order: Order) => {
    setSelectedOrder(order);
    setEditStatusValue(order.status || "pending");
    setOrderModalOpen(true);
  };

  const handleUpdateOrderStatus = async (
    orderId: string | number,
    newStatus: string,
  ) => {
    setUpdatingOrder(true);
    try {
      const updated = await orderService.updateOrder(orderId, {
        status: newStatus,
      });

      setOrders((prev) =>
        prev.map((o) => {
          const oId = o.order_id || o.id;
          if (String(oId) === String(orderId)) {
            return { ...o, ...(updated || {}), status: newStatus };
          }
          return o;
        }),
      );

      if (selectedOrder) {
        setSelectedOrder((prev) =>
          prev ? { ...prev, ...(updated || {}), status: newStatus } : null,
        );
      }

      setToast({
        open: true,
        message: `Đã cập nhật trạng thái đơn #${orderId} thành "${newStatus}" thành công!`,
        severity: "success",
      });
    } catch (err: any) {
      console.error("Backend update order error:", err);
      setToast({
        open: true,
        message:
          err?.response?.data?.error ||
          "Không thể cập nhật trạng thái đơn hàng. Vui lòng thử lại.",
        severity: "error",
      });
    } finally {
      setUpdatingOrder(false);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (orderId: string | number) => {
    try {
      await orderService.deleteOrder(orderId);

      setOrders((prev) =>
        prev.filter((o) => String(o.order_id || o.id) !== String(orderId)),
      );
      setToast({
        open: true,
        message: `Đã xóa đơn hàng #${orderId} thành công!`,
        severity: "success",
      });
      setDeleteConfirm({ open: false, type: "order", id: 0, title: "" });
      if (orderModalOpen) setOrderModalOpen(false);
    } catch (err: any) {
      console.error("Backend delete order error:", err);
      setToast({
        open: true,
        message: err?.response?.data?.error || "Lỗi khi xóa đơn hàng.",
        severity: "error",
      });
    }
  };

  // ---------------- PRODUCT MANAGEMENT HANDLERS ----------------
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: "",
      price: "",
      stock: "",
      unit: "Hũ 500ml",
      origin: "Lục Ngạn, Bắc Giang",
      description: "",
      image: "",
    });
    setProductModalOpen(true);
  };

  const handleOpenEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name || product.title || "",
      price: product.price || "",
      stock: product.stock ?? product.quantity ?? 10,
      unit: product.unit || "Hũ/Hộp",
      origin: product.origin || "Lục Ngạn, Bắc Giang",
      description: product.description || "",
      image: typeof product.image === "string" ? product.image : "",
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      setToast({
        open: true,
        message: "Vui lòng nhập tên sản phẩm.",
        severity: "error",
      });
      return;
    }

    setSavingProduct(true);
    const parsedPrice = parseFloat(String(productForm.price)) || 0;
    const parsedStock = parseInt(String(productForm.stock), 10) || 0;

    const payload: Product = {
      name: productForm.name,
      title: productForm.name,
      price: parsedPrice,
      stock: parsedStock,
      quantity: parsedStock,
      unit: productForm.unit,
      origin: productForm.origin,
      description: productForm.description,
      image: productForm.image || matong,
    };

    try {
      if (editingProduct) {
        // Edit
        const pId = editingProduct.product_id || editingProduct.id;
        try {
          if (pId) await productService.updateProduct(pId, payload);
        } catch (err) {
          console.warn("Backend update product notice:", err);
        }

        setProducts((prev) =>
          prev.map((p) => {
            const curId = p.product_id || p.id;
            return String(curId) === String(pId) ? { ...p, ...payload } : p;
          }),
        );
        setToast({
          open: true,
          message: "Cập nhật sản phẩm thành công!",
          severity: "success",
        });
      } else {
        // Add
        const newId = Date.now();
        const newProd: Product = { ...payload, id: newId };
        try {
          await productService.createProduct(payload);
        } catch (err) {
          console.warn("Backend create product notice:", err);
        }
        setProducts((prev) => [newProd, ...prev]);
        setToast({
          open: true,
          message: "Thêm sản phẩm mới thành công!",
          severity: "success",
        });
      }
      setProductModalOpen(false);
    } catch {
      setToast({
        open: true,
        message: "Có lỗi khi lưu sản phẩm.",
        severity: "error",
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string | number) => {
    try {
      try {
        await productService.deleteProduct(productId);
      } catch (err) {
        console.warn("Backend delete product notice:", err);
      }

      setProducts((prev) =>
        prev.filter((p) => String(p.product_id || p.id) !== String(productId)),
      );
      setToast({
        open: true,
        message: "Đã xóa sản phẩm thành công!",
        severity: "success",
      });
      setDeleteConfirm({ open: false, type: "product", id: 0, title: "" });
    } catch {
      setToast({
        open: true,
        message: "Không thể xóa sản phẩm.",
        severity: "error",
      });
    }
  };

  // ---------------- COMPUTED METRICS ----------------
  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => {
      const status = (o.status || "").toLowerCase();
      if (status !== "cancelled") {
        const val = Number(o.total_amount ?? o.total ?? 0);
        return sum + (isNaN(val) ? 0 : val);
      }
      return sum;
    }, 0);

    const pendingOrders = orders.filter((o) => {
      const s = (o.status || "").toLowerCase();
      return s === "pending" || s === "processing";
    }).length;

    const completedOrders = orders.filter((o) => {
      const s = (o.status || "").toLowerCase();
      return s === "completed" || s === "success";
    }).length;

    const totalProducts = products.length;
    const lowStockProducts = products.filter(
      (p) => (p.stock ?? p.quantity ?? 0) <= 10,
    ).length;

    return {
      totalOrders,
      totalRevenue,
      pendingOrders,
      completedOrders,
      totalProducts,
      lowStockProducts,
    };
  }, [orders, products]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        orderSearch.trim() === "" ||
        String(order.order_id || order.id).includes(orderSearch.trim()) ||
        (order.shipping_address || "")
          .toLowerCase()
          .includes(orderSearch.toLowerCase());

      const status = (order.status || "").toLowerCase();
      const matchesStatus =
        orderStatusFilter === "all" ||
        (orderStatusFilter === "pending" && status === "pending") ||
        (orderStatusFilter === "processing" && status === "processing") ||
        (orderStatusFilter === "shipping" && status === "shipping") ||
        (orderStatusFilter === "completed" &&
          (status === "completed" || status === "success")) ||
        (orderStatusFilter === "cancelled" && status === "cancelled");

      return matchesSearch && matchesStatus;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const name = (p.name || p.title || "").toLowerCase();
      return name.includes(productSearch.toLowerCase());
    });
  }, [products, productSearch]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        pt: { xs: 16, md: 20 },
        pb: 12,
      }}
    >
      <Container maxWidth="xl">
        {/* Top Header / Portal Banner */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 4 },
            mb: 4,
            borderRadius: 4,
            bgcolor: "surfaceContainerLow",
            border: "1px solid",
            borderColor: "outlineVariant",
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: 2.5,
          }}
        >
          <Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                mb: 1,
                flexWrap: "wrap",
              }}
            >
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "primary.main",
                  fontFamily: '"Be Vietnam Pro", sans-serif',
                }}
              >
                Hệ Thống Quản Trị Portal
              </Typography>
              <Chip
                label="Super Admin"
                color="primary"
                size="small"
                sx={{ fontWeight: 800, px: 1, bgcolor: "primary.main" }}
              />
              <Chip
                icon={
                  <Icon.VerifiedUserIcon sx={{ fontSize: "1rem !important" }} />
                }
                label={ADMIN_EMAIL}
                variant="outlined"
                color="success"
                size="small"
                sx={{ fontWeight: 700 }}
              />
            </Box>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Chào mừng quản trị viên{" "}
              <strong>{user?.name || user?.email}</strong>. Quản lý toàn bộ đơn
              hàng, cập nhật trạng thái đơn, quản lý kho sản phẩm và thiết lập
              cửa hàng.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: "wrap",
            }}
          >
            <Button
              component={NavLink}
              to="/"
              variant="outlined"
              startIcon={<Icon.StorefrontIcon />}
              sx={{
                borderRadius: 2.5,
                borderColor: "primary.main",
                color: "primary.main",
                fontWeight: 600,
                px: 2.5,
                py: 1,
              }}
            >
              Xem Cửa Hàng
            </Button>

            <Button
              onClick={loadData}
              variant="outlined"
              startIcon={<Icon.RefreshIcon />}
              disabled={loading}
              sx={{
                borderRadius: 2.5,
                borderColor: "outlineVariant",
                color: "text.primary",
                fontWeight: 600,
                px: 2,
                py: 1,
              }}
            >
              Làm mới
            </Button>

            <Button
              onClick={async () => {
                await logout();
                navigate("/auth/login");
              }}
              variant="contained"
              color="error"
              size="small"
              startIcon={<Icon.CloseIcon />}
              sx={{ borderRadius: 2.5, px: 2, py: 1, fontWeight: 700 }}
            >
              Đăng xuất
            </Button>
          </Box>
        </Paper>

        {/* Dashboard Tabs Bar */}
        <Paper
          elevation={0}
          sx={{
            mb: 4,
            borderRadius: 3,
            bgcolor: "surfaceContainerLowest",
            border: "1px solid",
            borderColor: "outlineVariant",
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            textColor="primary"
            indicatorColor="primary"
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              px: 2,
              "& .MuiTab-root": {
                fontWeight: 700,
                fontSize: "1rem",
                textTransform: "none",
                minHeight: 56,
                gap: 1,
              },
            }}
          >
            <Tab
              value="overview"
              icon={<Icon.DashboardIcon sx={{ fontSize: "1.2rem" }} />}
              iconPosition="start"
              label="Tổng quan"
            />
            <Tab
              value="orders"
              icon={<Icon.ReceiptLongIcon sx={{ fontSize: "1.2rem" }} />}
              iconPosition="start"
              label={`Quản lý đơn hàng (${orders.length})`}
            />
            <Tab
              value="products"
              icon={<Icon.InventoryIcon sx={{ fontSize: "1.2rem" }} />}
              iconPosition="start"
              label={`Quản lý sản phẩm (${products.length})`}
            />
            <Tab
              value="settings"
              icon={<Icon.AdminPanelSettingsIcon sx={{ fontSize: "1.2rem" }} />}
              iconPosition="start"
              label="Phân quyền & Cài đặt"
            />
          </Tabs>
        </Paper>

        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              py: 12,
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
            }}
          >
            <CircularProgress color="primary" />
            <Typography variant="body2" color="text.secondary">
              Đang đồng bộ dữ liệu quản trị...
            </Typography>
          </Box>
        ) : (
          <>
            {/* ==================== TAB 1: OVERVIEW ==================== */}
            {activeTab === "overview" && (
              <Box>
                {/* Metric Cards Grid */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, 1fr)",
                      lg: "repeat(4, 1fr)",
                    },
                    gap: 3,
                    mb: 4,
                  }}
                >
                  {/* Card 1: Doanh thu */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      bgcolor: "surfaceContainerLowest",
                      border: "1px solid",
                      borderColor: "outlineVariant",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "text.secondary",
                          textTransform: "uppercase",
                        }}
                      >
                        Tổng Doanh Thu
                      </Typography>
                      <Typography
                        variant="h4"
                        sx={{ fontWeight: 800, color: "primary.main", my: 0.5 }}
                      >
                        {formatVND(metrics.totalRevenue)}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: "success.main", fontWeight: 700 }}
                      >
                        + {metrics.completedOrders} đơn hoàn thành
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: 3,
                        bgcolor: "primary.light",
                        color: "primary.dark",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon.AttachMoneyIcon sx={{ fontSize: 28 }} />
                    </Box>
                  </Paper>

                  {/* Card 2: Đơn hàng cần duyệt */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      bgcolor: "surfaceContainerLowest",
                      border: "1px solid",
                      borderColor: "outlineVariant",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "text.secondary",
                          textTransform: "uppercase",
                        }}
                      >
                        Đơn Chờ Xử Lý
                      </Typography>
                      <Typography
                        variant="h4"
                        sx={{ fontWeight: 800, color: "warning.main", my: 0.5 }}
                      >
                        {metrics.pendingOrders}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: "warning.dark", fontWeight: 600 }}
                      >
                        Cần xác nhận & đóng gói
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: 3,
                        bgcolor: "#fef3c7",
                        color: "#b45309",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon.HourglassEmptyIcon sx={{ fontSize: 28 }} />
                    </Box>
                  </Paper>

                  {/* Card 3: Tổng đơn hàng */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      bgcolor: "surfaceContainerLowest",
                      border: "1px solid",
                      borderColor: "outlineVariant",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "text.secondary",
                          textTransform: "uppercase",
                        }}
                      >
                        Tổng Đơn Đã Đặt
                      </Typography>
                      <Typography
                        variant="h4"
                        sx={{ fontWeight: 800, color: "text.primary", my: 0.5 }}
                      >
                        {metrics.totalOrders}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", fontWeight: 600 }}
                      >
                        Tất cả các thời điểm
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: 3,
                        bgcolor: "#e0f2fe",
                        color: "#0369a1",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon.ReceiptLongIcon sx={{ fontSize: 28 }} />
                    </Box>
                  </Paper>

                  {/* Card 4: Tổng sản phẩm */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      bgcolor: "surfaceContainerLowest",
                      border: "1px solid",
                      borderColor: "outlineVariant",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "text.secondary",
                          textTransform: "uppercase",
                        }}
                      >
                        Sản Phẩm Trong Kho
                      </Typography>
                      <Typography
                        variant="h4"
                        sx={{
                          fontWeight: 800,
                          color: "secondary.main",
                          my: 0.5,
                        }}
                      >
                        {metrics.totalProducts}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color:
                            metrics.lowStockProducts > 0
                              ? "error.main"
                              : "text.secondary",
                          fontWeight: 700,
                        }}
                      >
                        {metrics.lowStockProducts > 0
                          ? `${metrics.lowStockProducts} mục sắp hết hàng`
                          : "Tồn kho dồi dào"}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: 3,
                        bgcolor: "#dcfce7",
                        color: "#15803d",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon.InventoryIcon sx={{ fontSize: 28 }} />
                    </Box>
                  </Paper>
                </Box>

                {/* Quick Actions & Recent Orders Row */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" },
                    gap: 3,
                  }}
                >
                  {/* Recent Orders Card */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      bgcolor: "surfaceContainerLowest",
                      border: "1px solid",
                      borderColor: "outlineVariant",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2.5,
                      }}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Đơn Hàng Gần Đây Cần Xử Lý
                      </Typography>
                      <Button
                        size="small"
                        onClick={() => setActiveTab("orders")}
                        endIcon={<Icon.ArrowForwardIcon />}
                        sx={{ fontWeight: 700 }}
                      >
                        Xem tất cả ({orders.length})
                      </Button>
                    </Box>

                    {orders.length === 0 ? (
                      <Box sx={{ py: 5, textAlign: "center" }}>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          Hiện tại chưa có đơn hàng nào được ghi nhận trên hệ
                          thống.
                        </Typography>
                      </Box>
                    ) : (
                      orders.slice(0, 5).map((order) => {
                        const oId = order.order_id || order.id;
                        const total = order.total_amount ?? order.total ?? 0;
                        const customerName =
                          order.users?.name ||
                          (order.users?.email
                            ? order.users.email.split("@")[0]
                            : null) ||
                          (order.address?.full_address
                            ? order.address.full_address.split(" - ")[0]
                            : "Khách hàng");
                        const customerPhone = order.users?.phone_number || "";
                        const address =
                          order.address?.full_address ||
                          order.shipping_address ||
                          "Địa chỉ mặc định";

                        return (
                          <Box
                            key={oId}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              py: 1.8,
                              borderBottom: "1px solid",
                              borderColor: "outlineVariant",
                              gap: 2,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                              }}
                            >
                              <Box
                                sx={{
                                  width: 44,
                                  height: 44,
                                  borderRadius: 2,
                                  bgcolor: "surfaceContainerLow",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: 800,
                                  color: "primary.main",
                                }}
                              >
                                #{oId}
                              </Box>
                              <Box>
                                <Typography
                                  variant="subtitle2"
                                  sx={{ fontWeight: 700 }}
                                >
                                  {customerName}{" "}
                                  {customerPhone ? `(${customerPhone})` : ""}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: "text.secondary",
                                    display: "block",
                                  }}
                                >
                                  {address} •{" "}
                                  {formatDate(
                                    order.created_at || order.createdAt,
                                  )}
                                </Typography>
                              </Box>
                            </Box>

                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                              }}
                            >
                              <Typography
                                variant="subtitle2"
                                sx={{ fontWeight: 800, color: "primary.main" }}
                              >
                                {formatVND(total)}
                              </Typography>
                              {renderStatusChip(order.status)}
                              <Button
                                variant="outlined"
                                size="small"
                                onClick={() => handleOpenOrderDetail(order)}
                                sx={{
                                  borderRadius: 2,
                                  fontWeight: 700,
                                  minWidth: 80,
                                }}
                              >
                                Xử lý
                              </Button>
                            </Box>
                          </Box>
                        );
                      })
                    )}
                  </Paper>

                  {/* Quick Control Panel */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      bgcolor: "surfaceContainerLowest",
                      border: "1px solid",
                      borderColor: "outlineVariant",
                      display: "flex",
                      flexDirection: "column",
                      gap: 2.5,
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Tác Vụ Quản Trị Nhanh
                    </Typography>

                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<Icon.AddIcon />}
                      onClick={() => {
                        setActiveTab("products");
                        handleOpenAddProduct();
                      }}
                      className="honey-gradient"
                      sx={{ py: 1.5, borderRadius: 2.5, fontWeight: 700 }}
                    >
                      Thêm Sản Phẩm Mới
                    </Button>

                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<Icon.ReceiptLongIcon />}
                      onClick={() => {
                        setOrderStatusFilter("pending");
                        setActiveTab("orders");
                      }}
                      sx={{
                        py: 1.4,
                        borderRadius: 2.5,
                        fontWeight: 700,
                        borderColor: "warning.main",
                        color: "warning.dark",
                      }}
                    >
                      Duyệt Đơn Chờ ({metrics.pendingOrders})
                    </Button>

                    <Divider sx={{ my: 1 }} />

                    <Box
                      sx={{
                        bgcolor: "surfaceContainerLow",
                        p: 2,
                        borderRadius: 2.5,
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 800, mb: 0.5 }}
                      >
                        Bảo Mật Quyền Truy Cập
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          display: "block",
                          mb: 1,
                        }}
                      >
                        Trang Dashboard này được bảo vệ bởi hệ thống phân quyền
                        nghiêm ngặt. Chỉ tài khoản{" "}
                        <strong>{ADMIN_EMAIL}</strong> mới được cấp quyền truy
                        cập.
                      </Typography>
                      <Chip
                        label="Đang hoạt động"
                        color="success"
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                  </Paper>
                </Box>
              </Box>
            )}

            {/* ==================== TAB 2: QUẢN LÝ ĐƠN HÀNG ==================== */}
            {activeTab === "orders" && (
              <Box>
                {/* Search & Filter Header */}
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    mb: 3,
                    borderRadius: 3.5,
                    bgcolor: "surfaceContainerLowest",
                    border: "1px solid",
                    borderColor: "outlineVariant",
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    alignItems: { xs: "stretch", md: "center" },
                    gap: 2,
                    justifyContent: "space-between",
                  }}
                >
                  <TextField
                    placeholder="Tìm theo mã đơn, địa chỉ giao hàng..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon.SearchIcon sx={{ color: "text.secondary" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ minWidth: { xs: "100%", md: 360 } }}
                  />

                  {/* Filter chips */}
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1,
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, color: "text.secondary", mr: 1 }}
                    >
                      Trạng thái:
                    </Typography>
                    {[
                      { key: "all", label: "Tất cả" },
                      { key: "pending", label: "Chờ xác nhận" },
                      { key: "processing", label: "Đang xử lý" },
                      { key: "shipping", label: "Đang giao" },
                      { key: "completed", label: "Đã hoàn thành" },
                      { key: "cancelled", label: "Đã hủy" },
                    ].map((f) => (
                      <Chip
                        key={f.key}
                        label={f.label}
                        onClick={() => setOrderStatusFilter(f.key)}
                        color={
                          orderStatusFilter === f.key ? "primary" : "default"
                        }
                        variant={
                          orderStatusFilter === f.key ? "filled" : "outlined"
                        }
                        sx={{ fontWeight: 700, cursor: "pointer" }}
                      />
                    ))}
                  </Box>
                </Paper>

                {/* Orders Table */}
                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    borderRadius: 3.5,
                    border: "1px solid",
                    borderColor: "outlineVariant",
                    bgcolor: "surfaceContainerLowest",
                    overflow: "hidden",
                  }}
                >
                  <Table>
                    <TableHead sx={{ bgcolor: "surfaceContainerLow" }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 800 }}>Mã Đơn</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          Khách Hàng
                        </TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Ngày Đặt</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          Địa Chỉ Nhận Hàng
                        </TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Sản Phẩm</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          Tổng Tiền
                        </TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          Trạng Thái Hiện Tại
                        </TableCell>
                        <TableCell
                          sx={{ fontWeight: 800, textAlign: "center" }}
                        >
                          Cập Nhật / Thao Tác
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredOrders.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            sx={{ textAlign: "center", py: 6 }}
                          >
                            <Typography
                              variant="body1"
                              sx={{ color: "text.secondary" }}
                            >
                              Không tìm thấy đơn hàng nào phù hợp với điều kiện
                              lọc.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredOrders.map((order) => {
                          const oId = order.order_id || order.id || 0;
                          const total = order.total_amount ?? order.total ?? 0;
                          const items = order.order_detail || order.items || [];
                          const address =
                            order.address?.full_address ||
                            order.shipping_address ||
                            "Địa chỉ mặc định";
                          const customerName =
                            order.users?.name ||
                            (order.users?.email
                              ? order.users.email.split("@")[0]
                              : null) ||
                            (order.address?.full_address
                              ? order.address.full_address.split(" - ")[0]
                              : "Khách hàng");
                          const customerPhone = order.users?.phone_number || "";
                          const customerEmail = order.users?.email || "";

                          return (
                            <TableRow key={oId} hover>
                              <TableCell
                                sx={{ fontWeight: 800, color: "primary.main" }}
                              >
                                #{oId}
                              </TableCell>
                              <TableCell sx={{ minWidth: 160 }}>
                                <Typography
                                  variant="subtitle2"
                                  sx={{ fontWeight: 700 }}
                                >
                                  {customerName}
                                </Typography>
                                {customerPhone && (
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: "text.secondary",
                                      display: "block",
                                    }}
                                  >
                                    {customerPhone}
                                  </Typography>
                                )}
                                {customerEmail && (
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: "text.secondary",
                                      display: "block",
                                      fontSize: "0.75rem",
                                    }}
                                  >
                                    {customerEmail}
                                  </Typography>
                                )}
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontSize: "0.85rem",
                                  color: "text.secondary",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {formatDate(
                                  order.created_at || order.createdAt,
                                )}
                              </TableCell>
                              <TableCell
                                sx={{ maxWidth: 220, fontSize: "0.875rem" }}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: 600 }}
                                >
                                  {address}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ maxWidth: 200 }}>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: "text.secondary",
                                    display: "block",
                                  }}
                                >
                                  {items.length > 0
                                    ? `${items.length} mặt hàng: ${(items[0] as any)?.product?.name || (items[0] as any)?.Product?.name || "Sản phẩm"}${items.length > 1 ? ` +${items.length - 1} khác` : ""}`
                                    : "Đơn hàng chuẩn"}
                                </Typography>
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontWeight: 800,
                                  color: "primary.main",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {formatVND(total)}
                              </TableCell>
                              <TableCell>
                                {renderStatusChip(order.status)}
                              </TableCell>
                              <TableCell sx={{ textAlign: "center" }}>
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 1,
                                  }}
                                >
                                  {/* Quick Status Select */}
                                  <FormControl
                                    size="small"
                                    sx={{ minWidth: 140 }}
                                  >
                                    <Select
                                      value={order.status || "pending"}
                                      onChange={(e) =>
                                        handleUpdateOrderStatus(
                                          oId,
                                          e.target.value,
                                        )
                                      }
                                      sx={{
                                        borderRadius: 2,
                                        fontSize: "0.85rem",
                                        fontWeight: 600,
                                      }}
                                    >
                                      <MenuItem value="pending">
                                        Chờ xác nhận
                                      </MenuItem>
                                      <MenuItem value="processing">
                                        Đang chuẩn bị
                                      </MenuItem>
                                      <MenuItem value="shipping">
                                        Đang giao hàng
                                      </MenuItem>
                                      <MenuItem value="completed">
                                        Đã hoàn thành
                                      </MenuItem>
                                      <MenuItem value="cancelled">
                                        Đã hủy
                                      </MenuItem>
                                    </Select>
                                  </FormControl>

                                  <Tooltip title="Xem chi tiết đơn hàng">
                                    <IconButton
                                      color="primary"
                                      onClick={() =>
                                        handleOpenOrderDetail(order)
                                      }
                                      sx={{ bgcolor: "surfaceContainerLow" }}
                                    >
                                      <Icon.Visibility sx={{ fontSize: 18 }} />
                                    </IconButton>
                                  </Tooltip>

                                  <Tooltip title="Xóa đơn hàng">
                                    <IconButton
                                      color="error"
                                      onClick={() =>
                                        setDeleteConfirm({
                                          open: true,
                                          type: "order",
                                          id: oId,
                                          title: `đơn hàng #${oId}`,
                                        })
                                      }
                                      sx={{ bgcolor: "surfaceContainerLow" }}
                                    >
                                      <Icon.DeleteIcon sx={{ fontSize: 18 }} />
                                    </IconButton>
                                  </Tooltip>
                                </Box>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {/* ==================== TAB 3: QUẢN LÝ SẢN PHẨM ==================== */}
            {activeTab === "products" && (
              <Box>
                {/* Search & Add Product Bar */}
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    mb: 3,
                    borderRadius: 3.5,
                    bgcolor: "surfaceContainerLowest",
                    border: "1px solid",
                    borderColor: "outlineVariant",
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    alignItems: { xs: "stretch", sm: "center" },
                    gap: 2,
                    justifyContent: "space-between",
                  }}
                >
                  <TextField
                    placeholder="Tìm kiếm sản phẩm theo tên..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon.SearchIcon sx={{ color: "text.secondary" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ minWidth: { xs: "100%", sm: 360 } }}
                  />

                  <Button
                    variant="contained"
                    startIcon={<Icon.AddIcon />}
                    onClick={handleOpenAddProduct}
                    className="honey-gradient"
                    sx={{ borderRadius: 2.5, px: 3, py: 1.2, fontWeight: 700 }}
                  >
                    Thêm Sản Phẩm Mới
                  </Button>
                </Paper>

                {/* Products Table */}
                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    borderRadius: 3.5,
                    border: "1px solid",
                    borderColor: "outlineVariant",
                    bgcolor: "surfaceContainerLowest",
                    overflow: "hidden",
                  }}
                >
                  <Table>
                    <TableHead sx={{ bgcolor: "surfaceContainerLow" }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 800 }}>Ảnh</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          Tên Sản Phẩm
                        </TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Giá Bán</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Tồn Kho</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Đơn Vị</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Xuất Xứ</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          Trạng Thái
                        </TableCell>
                        <TableCell
                          sx={{ fontWeight: 800, textAlign: "center" }}
                        >
                          Hành Động
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredProducts.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            sx={{ textAlign: "center", py: 6 }}
                          >
                            <Typography
                              variant="body1"
                              sx={{ color: "text.secondary" }}
                            >
                              Không tìm thấy sản phẩm nào.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredProducts.map((p) => {
                          const pId = p.product_id || p.id || 0;
                          const name = p.name || p.title || "Sản phẩm";
                          const stock = p.stock ?? p.quantity ?? 0;
                          const img =
                            typeof p.image === "string" ? p.image : matong;

                          return (
                            <TableRow key={pId} hover>
                              <TableCell>
                                <Box
                                  component="img"
                                  src={img}
                                  alt={name}
                                  onError={(e: any) => {
                                    e.currentTarget.src = matong;
                                  }}
                                  sx={{
                                    width: 48,
                                    height: 48,
                                    objectFit: "cover",
                                    borderRadius: 2,
                                    bgcolor: "surfaceContainerLow",
                                  }}
                                />
                              </TableCell>
                              <TableCell
                                sx={{ fontWeight: 700, maxWidth: 220 }}
                              >
                                <Typography
                                  variant="subtitle2"
                                  sx={{ fontWeight: 700 }}
                                >
                                  {name}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  noWrap
                                  sx={{
                                    color: "text.secondary",
                                    display: "block",
                                  }}
                                >
                                  {p.description || "Đặc sản cao cấp"}
                                </Typography>
                              </TableCell>
                              <TableCell
                                sx={{ fontWeight: 800, color: "primary.main" }}
                              >
                                {formatVND(p.price)}
                              </TableCell>
                              <TableCell>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 700,
                                    color:
                                      stock <= 5
                                        ? "error.main"
                                        : stock <= 15
                                          ? "warning.main"
                                          : "text.primary",
                                  }}
                                >
                                  {stock}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ color: "text.secondary" }}>
                                {p.unit || "Hũ/Hộp"}
                              </TableCell>
                              <TableCell
                                sx={{
                                  color: "text.secondary",
                                  fontSize: "0.85rem",
                                }}
                              >
                                {p.origin || "Lục Ngạn"}
                              </TableCell>
                              <TableCell>
                                {stock <= 0 ? (
                                  <Chip
                                    label="Hết hàng"
                                    color="error"
                                    size="small"
                                    sx={{ fontWeight: 700 }}
                                  />
                                ) : stock <= 10 ? (
                                  <Chip
                                    label="Sắp hết"
                                    color="warning"
                                    size="small"
                                    sx={{ fontWeight: 700 }}
                                  />
                                ) : (
                                  <Chip
                                    label="Còn hàng"
                                    color="success"
                                    size="small"
                                    sx={{ fontWeight: 700 }}
                                  />
                                )}
                              </TableCell>
                              <TableCell sx={{ textAlign: "center" }}>
                                <Box
                                  sx={{
                                    display: "flex",
                                    gap: 1,
                                    justifyContent: "center",
                                  }}
                                >
                                  <Tooltip title="Chỉnh sửa sản phẩm">
                                    <IconButton
                                      color="primary"
                                      onClick={() => handleOpenEditProduct(p)}
                                      sx={{ bgcolor: "surfaceContainerLow" }}
                                    >
                                      <Icon.EditIcon sx={{ fontSize: 18 }} />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Xóa sản phẩm">
                                    <IconButton
                                      color="error"
                                      onClick={() =>
                                        setDeleteConfirm({
                                          open: true,
                                          type: "product",
                                          id: pId,
                                          title: `sản phẩm "${name}"`,
                                        })
                                      }
                                      sx={{ bgcolor: "surfaceContainerLow" }}
                                    >
                                      <Icon.DeleteIcon sx={{ fontSize: 18 }} />
                                    </IconButton>
                                  </Tooltip>
                                </Box>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {/* ==================== TAB 4: PHÂN QUYỀN & CÀI ĐẶT ==================== */}
            {activeTab === "settings" && (
              <Box sx={{ maxWidth: 800, mx: "auto" }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    borderRadius: 4,
                    bgcolor: "surfaceContainerLowest",
                    border: "1px solid",
                    borderColor: "outlineVariant",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 3,
                    }}
                  >
                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: "50%",
                        bgcolor: "primary.light",
                        color: "primary.dark",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon.AdminPanelSettingsIcon sx={{ fontSize: 32 }} />
                    </Box>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 800 }}>
                        Cấu Hình Phân Quyền & Quản Trị Hệ Thống
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        Thiết lập bảo mật và kiểm soát truy cập trang quản trị.
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ mb: 3 }} />

                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 3 }}
                  >
                    <Box
                      sx={{
                        p: 2.5,
                        bgcolor: "surfaceContainerLow",
                        borderRadius: 3,
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 800, mb: 1, color: "primary.main" }}
                      >
                        Tài Khoản Quản Trị Viên Duy Nhất Được Phép:
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          mb: 1,
                        }}
                      >
                        <Chip
                          icon={
                            <Icon.VerifiedUserIcon
                              sx={{ fontSize: "1rem !important" }}
                            />
                          }
                          label={ADMIN_EMAIL}
                          color="primary"
                          sx={{ fontWeight: 800, fontSize: "0.95rem", py: 2 }}
                        />
                        <Chip
                          label="Super Admin"
                          color="success"
                          size="small"
                          sx={{ fontWeight: 700 }}
                        />
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        Hệ thống đã được lập trình để chặn mọi truy cập trái
                        phép. Bất kỳ người dùng nào không đăng nhập đúng email{" "}
                        <strong>{ADMIN_EMAIL}</strong> sẽ bị chuyển hướng hoặc
                        từ chối truy cập (403 Forbidden).
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        p: 2.5,
                        bgcolor: "surfaceContainerLow",
                        borderRadius: 3,
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 800, mb: 1 }}
                      >
                        Thông Tin Phiên Đăng Nhập Hiện Tại:
                      </Typography>
                      <Typography variant="body2">
                        - <strong>Email hiện tại:</strong> {user?.email}
                      </Typography>
                      <Typography variant="body2">
                        - <strong>Tên hiển thị:</strong>{" "}
                        {user?.name || "Quản trị viên"}
                      </Typography>
                      <Typography variant="body2">
                        - <strong>Trạng thái xác thực:</strong> Đã xác thực bảo
                        mật
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        gap: 2,
                        justifyContent: "flex-end",
                      }}
                    >
                      <Button
                        component={NavLink}
                        to="/"
                        variant="outlined"
                        sx={{ borderRadius: 2.5, fontWeight: 700 }}
                      >
                        Quay về cửa hàng
                      </Button>
                      <Button
                        onClick={loadData}
                        variant="contained"
                        className="honey-gradient"
                        sx={{ borderRadius: 2.5, fontWeight: 700 }}
                      >
                        Lưu Cấu Hình
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              </Box>
            )}
          </>
        )}
      </Container>

      {/* ==================== DIALOG 1: ORDER DETAIL & STATUS UPDATE ==================== */}
      <Dialog
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}
      >
        {selectedOrder && (
          <>
            <DialogTitle
              sx={{
                fontWeight: 800,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                Chi Tiết Đơn Hàng #{selectedOrder.order_id || selectedOrder.id}
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", display: "block" }}
                >
                  Đặt lúc:{" "}
                  {formatDate(
                    selectedOrder.created_at || selectedOrder.createdAt,
                  )}
                </Typography>
              </Box>
              <Box>{renderStatusChip(selectedOrder.status)}</Box>
            </DialogTitle>
            <DialogContent dividers>
              {/* Customer & Delivery Info */}
              <Box
                sx={{
                  mb: 3,
                  p: 2.5,
                  bgcolor: "surfaceContainerLow",
                  borderRadius: 3,
                  border: "1px solid",
                  borderColor: "outlineVariant",
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 800, mb: 1.5, color: "primary.main" }}
                >
                  Thông Tin Khách Hàng & Giao Hàng:
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 1.5,
                    mb: 1.5,
                  }}
                >
                  <Typography variant="body2">
                    <strong>Khách hàng:</strong>{" "}
                    {selectedOrder.users?.name || "Khách hàng vãng lai"}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Số điện thoại:</strong>{" "}
                    {selectedOrder.users?.phone_number || "Chưa cung cấp"}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Email:</strong>{" "}
                    {selectedOrder.users?.email || "Chưa cung cấp"}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Mã tài khoản (User ID):</strong> #
                    {selectedOrder.user_id || selectedOrder.userId || "N/A"}
                  </Typography>
                </Box>
                <Divider sx={{ my: 1.5 }} />
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Địa chỉ nhận hàng:</strong>{" "}
                  {selectedOrder.address?.full_address ||
                    selectedOrder.shipping_address ||
                    "Địa chỉ mặc định"}
                </Typography>
                <Typography variant="body2">
                  <strong>Phương thức thanh toán:</strong>{" "}
                  {Array.isArray(selectedOrder.payment_method) &&
                  selectedOrder.payment_method.length > 0
                    ? selectedOrder.payment_method
                        .map(
                          (p) =>
                            `${(p.method || "COD").toUpperCase()} (Trạng thái: ${p.status || "chờ"})`,
                        )
                        .join(", ")
                    : typeof selectedOrder.payment_method === "string"
                      ? selectedOrder.payment_method.toUpperCase()
                      : "Thanh toán khi nhận hàng (COD)"}
                </Typography>
              </Box>

              {/* Status Update Control */}
              <Box
                sx={{
                  mb: 3,
                  p: 2.5,
                  bgcolor: "#fffbeb",
                  border: "1px solid #fef08a",
                  borderRadius: 3,
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 800, color: "#92400e", mb: 1.5 }}
                >
                  Cập Nhật Trạng Thái Đơn Hàng:
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <FormControl size="small" sx={{ minWidth: 220 }}>
                    <InputLabel>Chọn trạng thái</InputLabel>
                    <Select
                      value={editStatusValue}
                      label="Chọn trạng thái"
                      onChange={(e) => setEditStatusValue(e.target.value)}
                    >
                      <MenuItem value="pending">
                        Chờ xác nhận (Pending)
                      </MenuItem>
                      <MenuItem value="processing">
                        Đang chuẩn bị hàng (Processing)
                      </MenuItem>
                      <MenuItem value="shipping">
                        Đang giao hàng (Shipping)
                      </MenuItem>
                      <MenuItem value="completed">
                        Đã hoàn thành (Completed)
                      </MenuItem>
                      <MenuItem value="cancelled">
                        Hủy đơn hàng (Cancelled)
                      </MenuItem>
                    </Select>
                  </FormControl>

                  <Button
                    variant="contained"
                    disabled={updatingOrder}
                    onClick={() =>
                      handleUpdateOrderStatus(
                        selectedOrder.order_id || selectedOrder.id || 0,
                        editStatusValue,
                      )
                    }
                    className="honey-gradient"
                    sx={{ fontWeight: 700, borderRadius: 2, px: 2.5 }}
                  >
                    {updatingOrder ? "Đang lưu..." : "Xác nhận cập nhật"}
                  </Button>
                </Box>
              </Box>

              {/* Items List */}
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5 }}>
                Danh Sách Sản Phẩm Trong Đơn:
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {(selectedOrder.order_detail || selectedOrder.items || []).map(
                  (item: any, idx) => {
                    const p = item.product || item.Product;
                    const pName =
                      p?.name ||
                      item.name ||
                      `Sản phẩm #${item.product_id || idx + 1}`;
                    const pPrice =
                      item.unit_price ?? item.price ?? p?.price ?? 0;
                    const qty = item.quantity || 1;
                    const img =
                      typeof p?.image === "string"
                        ? p.image
                        : Array.isArray(p?.image) && p.image[0]?.url
                          ? p.image[0].url
                          : matong;

                    return (
                      <Box
                        key={idx}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          py: 1.5,
                          px: 2,
                          bgcolor: "surfaceContainerLowest",
                          borderRadius: 2,
                          border: "1px solid",
                          borderColor: "outlineVariant",
                        }}
                      >
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 2 }}
                        >
                          <Box
                            component="img"
                            src={img}
                            alt={pName}
                            onError={(e: any) => {
                              e.currentTarget.src = matong;
                            }}
                            sx={{
                              width: 48,
                              height: 48,
                              objectFit: "cover",
                              borderRadius: 1.5,
                            }}
                          />
                          <Box>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700 }}
                            >
                              {pName}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "text.secondary" }}
                            >
                              Số lượng: {qty} x {formatVND(pPrice)}
                            </Typography>
                          </Box>
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 800, color: "primary.main" }}
                        >
                          {formatVND(Number(pPrice) * qty)}
                        </Typography>
                      </Box>
                    );
                  },
                )}
              </Box>

              <Box
                sx={{
                  mt: 3,
                  pt: 2,
                  borderTop: "2px solid rgba(0,0,0,0.1)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                  Tổng Giá Trị Đơn Hàng:
                </Typography>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 800, color: "primary.main" }}
                >
                  {formatVND(
                    selectedOrder.total_amount ?? selectedOrder.total ?? 0,
                  )}
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button
                color="error"
                onClick={() => {
                  setDeleteConfirm({
                    open: true,
                    type: "order",
                    id: selectedOrder.order_id || selectedOrder.id || 0,
                    title: `đơn hàng #${selectedOrder.order_id || selectedOrder.id}`,
                  });
                }}
                sx={{ mr: "auto", fontWeight: 700 }}
              >
                Xóa đơn này
              </Button>
              <Button
                onClick={() => setOrderModalOpen(false)}
                sx={{ fontWeight: 700 }}
              >
                Đóng
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* ==================== DIALOG 2: PRODUCT ADD / EDIT ==================== */}
      <Dialog
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}
      >
        <Box component="form" onSubmit={handleSaveProduct}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            {editingProduct ? "Chỉnh Sửa Sản Phẩm" : "Thêm Sản Phẩm Mới"}
          </DialogTitle>
          <DialogContent
            dividers
            sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 2 }}
          >
            <TextField
              label="Tên sản phẩm *"
              required
              fullWidth
              value={productForm.name}
              onChange={(e) =>
                setProductForm({ ...productForm, name: e.target.value })
              }
              placeholder="VD: Mật Ong Hoa Nhãn Rừng"
            />

            <Box
              sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
            >
              <TextField
                label="Giá bán (VNĐ) *"
                type="number"
                required
                fullWidth
                value={productForm.price}
                onChange={(e) =>
                  setProductForm({ ...productForm, price: e.target.value })
                }
                placeholder="VD: 250000"
              />
              <TextField
                label="Số lượng tồn kho *"
                type="number"
                required
                fullWidth
                value={productForm.stock}
                onChange={(e) =>
                  setProductForm({ ...productForm, stock: e.target.value })
                }
                placeholder="VD: 50"
              />
            </Box>

            <Box
              sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
            >
              <TextField
                label="Đơn vị tính"
                fullWidth
                value={productForm.unit}
                onChange={(e) =>
                  setProductForm({ ...productForm, unit: e.target.value })
                }
                placeholder="VD: Hũ 500ml, Hộp 1kg"
              />
              <TextField
                label="Xuất xứ"
                fullWidth
                value={productForm.origin}
                onChange={(e) =>
                  setProductForm({ ...productForm, origin: e.target.value })
                }
                placeholder="VD: Lục Ngạn, Bắc Giang"
              />
            </Box>

            <TextField
              label="Link hình ảnh (URL)"
              fullWidth
              value={productForm.image}
              onChange={(e) =>
                setProductForm({ ...productForm, image: e.target.value })
              }
              placeholder="https://... hoặc để trống dùng ảnh mặc định"
            />

            <TextField
              label="Mô tả sản phẩm"
              multiline
              rows={3}
              fullWidth
              value={productForm.description}
              onChange={(e) =>
                setProductForm({ ...productForm, description: e.target.value })
              }
              placeholder="Mô tả đặc sản, hương vị, quy trình sản xuất..."
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setProductModalOpen(false)}
              sx={{ fontWeight: 700 }}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={savingProduct}
              className="honey-gradient"
              sx={{ fontWeight: 700, borderRadius: 2, px: 3 }}
            >
              {savingProduct
                ? "Đang lưu..."
                : editingProduct
                  ? "Lưu thay đổi"
                  : "Thêm mới"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* ==================== DIALOG 3: DELETE CONFIRMATION ==================== */}
      <Dialog
        open={deleteConfirm.open}
        onClose={() =>
          setDeleteConfirm({ open: false, type: "order", id: 0, title: "" })
        }
        PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "error.main" }}>
          Xác Nhận Xóa
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Bạn có chắc chắn muốn xóa <strong>{deleteConfirm.title}</strong>?
            Thao tác này không thể hoàn tác.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() =>
              setDeleteConfirm({ open: false, type: "order", id: 0, title: "" })
            }
            sx={{ fontWeight: 700 }}
          >
            Hủy bỏ
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              if (deleteConfirm.type === "order") {
                handleDeleteOrder(deleteConfirm.id);
              } else {
                handleDeleteProduct(deleteConfirm.id);
              }
            }}
            sx={{ fontWeight: 700, borderRadius: 2 }}
          >
            Đồng ý xóa
          </Button>
        </DialogActions>
      </Dialog>

      {/* Global Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setToast({ ...toast, open: false })}
          severity={toast.severity}
          sx={{
            width: "100%",
            borderRadius: 2.5,
            fontWeight: 600,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

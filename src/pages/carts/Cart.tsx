import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Container,
  Typography,
  IconButton,
  Button,
  Divider,
  CircularProgress,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  CreditCard,
  CheckCircle2,
  Printer,
  Sparkles,
  MapPin,
  User as UserIcon,
  Phone as PhoneIcon,
  ExternalLink,
} from "lucide-react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { cartService, orderService, productService, addressService } from "../../services";
import type { CartItem, Address } from "../../services";
import { useAuth } from "../../context/AuthContext";
import matong from "../../assets/images/products/matong.png";

const FREE_SHIPPING_THRESHOLD = 500000;

export const Cart: React.FC = () => {
  const { isAuthenticated, user, refreshCartCount } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Mode: "cart" | "checkout" | "success"
  const initialMode = searchParams.get("step") === "checkout" ? "checkout" : "cart";
  const [currentStep, setCurrentStep] = useState<"cart" | "checkout" | "success">(initialMode);

  // Cart Items
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Address states
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [addressLoading, setAddressLoading] = useState<boolean>(false);
  const [addressModalOpen, setAddressModalOpen] = useState<boolean>(false);

  // Address Modal form states
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newRecipientName, setNewRecipientName] = useState<string>("");
  const [newPhone, setNewPhone] = useState<string>("");
  const [newFullAddress, setNewFullAddress] = useState<string>("");
  const [newIsDefault, setNewIsDefault] = useState<boolean>(false);
  const [savingNewAddress, setSavingNewAddress] = useState<boolean>(false);

  // Fallback form states if user has no address
  const [recipientName, setRecipientName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [shippingAddress, setShippingAddress] = useState<string>("");
  const [city, setCity] = useState<string>("Bắc Giang");
  const [notes, setNotes] = useState<string>("");

  // Shipping & Payment
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "vietqr">("cod");

  // Vouchers
  const [promoCode, setPromoCode] = useState<string>("MATRUNG10");
  const [appliedPromo, setAppliedPromo] = useState<string | null>("MATRUNG10");
  const [promoMsg, setPromoMsg] = useState<string>("Đã áp dụng voucher giảm 10%");

  // Processing & Success State
  const [processingOrder, setProcessingOrder] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);

  // Toast
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const parseAddressParts = (fullStr?: string) => {
    if (!fullStr) return { name: "", phone: "", address: "" };
    const match = fullStr.match(/^(.*?)\s*\(([\d\s+.-]+)\)\s*-\s*(.*)$/);
    if (match) {
      return { name: match[1].trim(), phone: match[2].trim(), address: match[3].trim() };
    }
    const match2 = fullStr.match(/^(.*?)\s*-\s*(.*)$/);
    if (match2) {
      return { name: match2[1].trim(), phone: "", address: match2[2].trim() };
    }
    return { name: "", phone: "", address: fullStr };
  };

  const loadCart = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await cartService.getCart();
      setCartItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading cart:", err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAddresses = useCallback(async () => {
    if (!isAuthenticated) return;
    setAddressLoading(true);
    try {
      const list = await addressService.getAddresses();
      setAddresses(list);
      if (list.length > 0) {
        const def = list.find((a) => a.is_default) || list[0];
        setSelectedAddress((prev) => {
          if (prev) {
            const found = list.find((a) => a.id === prev.id);
            if (found) return found;
          }
          return def;
        });
        const parsed = parseAddressParts(def.full_address);
        if (parsed.name) setRecipientName(parsed.name);
        if (parsed.phone) setPhone(parsed.phone);
        if (parsed.address) setShippingAddress(parsed.address);
      } else {
        setSelectedAddress(null);
      }
    } catch (err) {
      console.error("Error loading addresses:", err);
    } finally {
      setAddressLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadCart();
    loadAddresses();
  }, [isAuthenticated, loadAddresses]);

  useEffect(() => {
    if (user) {
      if (user.name && !recipientName) {
        setRecipientName(user.name);
      }
      const uPhone = user.phone || (user as any).phone_number;
      if (uPhone && !phone) {
        setPhone(uPhone);
      }
    }
  }, [user]);

  // Helpers for items
  const getItemPrice = (item: CartItem): number => {
    const rawPrice = item.Product?.price ?? item.product?.price ?? item.price ?? 0;
    const num = typeof rawPrice === "number" ? rawPrice : parseFloat(String(rawPrice));
    return isNaN(num) ? 0 : num;
  };

  const getItemTitle = (item: CartItem): string => {
    return item.Product?.name || item.product?.name || item.title || "Mật Ong Rừng Sơn Động";
  };

  const getItemImage = (item: CartItem): string => {
    const img = item.Product?.image || item.product?.image || item.image;
    return productService.getImageUrl(img, matong);
  };

  const getItemId = (item: CartItem, index: number): number | string => {
    return item.id || item.cart_id || index;
  };

  // Calculations matching Mộc Mật
  const rawSubtotal = useMemo(() => {
    return cartItems.reduce((acc, item) => {
      return acc + getItemPrice(item) * (item.quantity || 1);
    }, 0);
  }, [cartItems]);

  const discountAmount = appliedPromo === "MATRUNG10" ? Math.round(rawSubtotal * 0.1) : 0;
  const isFreeShipEligible = rawSubtotal >= FREE_SHIPPING_THRESHOLD || appliedPromo === "FREESHIP";
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - rawSubtotal);
  const progressPercent = Math.min(100, Math.round((rawSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const baseShippingFee = isFreeShipEligible ? 0 : 30000;
  const shippingFee = shippingMethod === "express" ? baseShippingFee + 25000 : baseShippingFee;
  const finalTotal = Math.max(0, rawSubtotal - discountAmount + shippingFee);

  // Voucher handler
  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoCode.trim().toUpperCase();
    if (!clean) return;

    if (clean === "MATRUNG10") {
      setAppliedPromo("MATRUNG10");
      setPromoMsg("Đã áp dụng giảm 10% trên tổng giá trị sản phẩm");
    } else if (clean === "FREESHIP") {
      setAppliedPromo("FREESHIP");
      setPromoMsg("Đã áp dụng miễn phí vận chuyển tiêu chuẩn");
    } else {
      setAppliedPromo(null);
      setPromoMsg('Mã không hợp lệ. Hãy thử "MATRUNG10" hoặc "FREESHIP"');
    }
  };

  // Quantity handlers
  const handleUpdateQuantity = async (item: CartItem, newQty: number) => {
    if (newQty < 1) {
      handleRemoveItem(item);
      return;
    }

    const itemId = item.id || item.cart_id;
    if (!itemId) return;

    setCartItems((prev) =>
      prev.map((i) => (i.id === itemId || i.cart_id === itemId ? { ...i, quantity: newQty } : i))
    );

    try {
      await cartService.updateCartItem(itemId, { quantity: newQty });
      await refreshCartCount();
    } catch (err) {
      console.error("Error updating cart quantity:", err);
      setSnackbar({
        open: true,
        message: "Không thể cập nhật số lượng. Vui lòng thử lại.",
        severity: "error",
      });
      loadCart();
    }
  };

  const handleRemoveItem = async (item: CartItem) => {
    const itemId = item.id || item.cart_id;
    if (!itemId) return;

    try {
      await cartService.removeFromCart(itemId);
      setCartItems((prev) => prev.filter((i) => i.id !== itemId && i.cart_id !== itemId));
      await refreshCartCount();
      setSnackbar({
        open: true,
        message: "Đã xóa sản phẩm khỏi giỏ hàng.",
        severity: "info",
      });
    } catch (err) {
      console.error("Error removing cart item:", err);
      setSnackbar({
        open: true,
        message: "Không thể xóa sản phẩm.",
        severity: "error",
      });
    }
  };

  // Address Actions
  const handleSetDefaultAddress = async (addrId: number) => {
    try {
      await addressService.setDefaultAddress(addrId);
      setSnackbar({ open: true, message: "Đã đặt làm địa chỉ mặc định thành công!", severity: "success" });
      await loadAddresses();
    } catch (err: any) {
      setSnackbar({ open: true, message: err?.response?.data?.error || "Không thể đặt làm mặc định.", severity: "error" });
    }
  };

  const handleDeleteAddress = async (addrId: number) => {
    try {
      await addressService.deleteAddress(addrId);
      setSnackbar({ open: true, message: "Đã xóa địa chỉ thành công!", severity: "success" });
      await loadAddresses();
    } catch (err: any) {
      setSnackbar({ open: true, message: err?.response?.data?.error || "Không thể xóa địa chỉ.", severity: "error" });
    }
  };

  const handleCreateNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecipientName.trim()) {
      setSnackbar({ open: true, message: "Vui lòng nhập họ và tên người nhận.", severity: "error" });
      return;
    }
    const cleanP = newPhone.trim().replace(/\s+/g, "");
    if (!cleanP || cleanP.length < 9) {
      setSnackbar({ open: true, message: "Vui lòng nhập số điện thoại hợp lệ (tối thiểu 9 số).", severity: "error" });
      return;
    }
    if (!newFullAddress.trim()) {
      setSnackbar({ open: true, message: "Vui lòng nhập địa chỉ nhận hàng chi tiết.", severity: "error" });
      return;
    }

    setSavingNewAddress(true);
    try {
      const created = await addressService.createAddress({
        recipient_name: newRecipientName.trim(),
        name: newRecipientName.trim(),
        phone: cleanP,
        phone_number: cleanP,
        full_address: newFullAddress.trim(),
        address: newFullAddress.trim(),
        is_default: Boolean(newIsDefault || addresses.length === 0),
      });

      setSnackbar({ open: true, message: "Đã thêm địa chỉ mới thành công!", severity: "success" });
      setShowAddForm(false);
      setNewRecipientName("");
      setNewPhone("");
      setNewFullAddress("");
      setNewIsDefault(false);

      const updatedList = await addressService.getAddresses();
      setAddresses(updatedList);
      if (created && created.id) {
        const found = updatedList.find((a) => a.id === created.id);
        if (found) setSelectedAddress(found);
      }
    } catch (err: any) {
      console.error("Create new address error:", err);
      setSnackbar({ open: true, message: err?.response?.data?.error || "Không thể thêm địa chỉ.", severity: "error" });
    } finally {
      setSavingNewAddress(false);
    }
  };

  // Checkout Handler
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/auth/login");
      return;
    }

    if (cartItems.length === 0) {
      setSnackbar({ open: true, message: "Giỏ hàng đang trống.", severity: "info" });
      return;
    }

    let finalAddressId: number | undefined = selectedAddress ? Number(selectedAddress.id) : undefined;
    let finalShippingAddress = "";
    let finalRecipientName = recipientName.trim();
    let finalPhone = phone.trim().replace(/\s+/g, "");

    if (selectedAddress) {
      finalShippingAddress = selectedAddress.full_address || "";
      const parsed = parseAddressParts(selectedAddress.full_address);
      if (parsed.name) finalRecipientName = parsed.name;
      if (parsed.phone) finalPhone = parsed.phone;
      if (!finalRecipientName) finalRecipientName = user?.name || "Khách hàng";
      if (!finalPhone) finalPhone = user?.phone || (user as any)?.phone_number || "";
    } else {
      if (!finalRecipientName) {
        setSnackbar({ open: true, message: "Vui lòng nhập họ tên người nhận.", severity: "error" });
        return;
      }
      if (!finalPhone || finalPhone.length < 9) {
        setSnackbar({ open: true, message: "Vui lòng nhập số điện thoại hợp lệ.", severity: "error" });
        return;
      }
      if (!shippingAddress.trim()) {
        setSnackbar({ open: true, message: "Vui lòng nhập địa chỉ nhận hàng chi tiết.", severity: "error" });
        return;
      }

      finalShippingAddress = `${shippingAddress.trim()}${city ? `, ${city}` : ""}`;

      // Auto save as default address
      try {
        const createdAddr = await addressService.createAddress({
          recipient_name: finalRecipientName,
          name: finalRecipientName,
          phone: finalPhone,
          phone_number: finalPhone,
          full_address: finalShippingAddress,
          address: finalShippingAddress,
          is_default: true,
        });
        if (createdAddr && createdAddr.id) {
          finalAddressId = Number(createdAddr.id);
        }
      } catch (err) {
        console.warn("Auto create default address error:", err);
      }
    }

    setProcessingOrder(true);
    try {
      const orderPayload = {
        address_id: finalAddressId,
        payment_method: paymentMethod,
        total: finalTotal,
        recipient_name: finalRecipientName,
        phone: finalPhone,
        recipient_phone: finalPhone,
        shipping_address: finalShippingAddress,
        notes: notes.trim(),
        is_default: addresses.length === 0 ? true : undefined,
        items: cartItems.map((item) => ({
          product_id: Number(item.product_id || item.productId || item.Product?.product_id || item.Product?.id || 1),
          quantity: item.quantity || 1,
          price: getItemPrice(item),
        })),
      };

      const resultOrder = await orderService.createOrder(orderPayload);

      // Structure confirmed order for receipt view
      const generatedOrder = {
        id: resultOrder?.order_id || resultOrder?.id || `MM-${Math.floor(100000 + Math.random() * 900000)}`,
        date: new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }),
        customerName: finalRecipientName,
        phone: finalPhone,
        address: finalShippingAddress,
        paymentMethod: paymentMethod,
        subtotal: rawSubtotal,
        discount: discountAmount,
        shippingFee: shippingFee,
        total: finalTotal,
        items: cartItems.map((item) => ({
          name: getItemTitle(item),
          price: getItemPrice(item),
          quantity: item.quantity || 1,
          image: getItemImage(item),
        })),
        trackingNumber: `VNPOST${Math.floor(10000000 + Math.random() * 90000000)}`,
      };

      setConfirmedOrder(generatedOrder);
      setCurrentStep("success");
      setCartItems([]);
      await refreshCartCount();
      await loadAddresses();
    } catch (err: any) {
      console.error("Order placement error:", err);
      setSnackbar({
        open: true,
        message: err?.response?.data?.error || "Không thể hoàn tất đặt hàng. Vui lòng thử lại.",
        severity: "error",
      });
    } finally {
      setProcessingOrder(false);
    }
  };

  // ==========================================
  // VIEW 3: ORDER SUCCESS & RECEIPT (CLONE MỘC MẬT)
  // ==========================================
  if (currentStep === "success" && confirmedOrder) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "#FDFBF7", pt: { xs: 16, md: 20 }, pb: 12 }}>
        <Container maxWidth="md">
          <Box sx={{ textAlign: "center", mb: 5 }}>
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                bgcolor: "#ECFDF5",
                color: "#15803D",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2.5,
                boxShadow: "0 0 0 10px #D1FAE5",
              }}
            >
              <CheckCircle2 size={40} />
            </Box>
            <Typography
              variant="caption"
              sx={{ fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "#92400E", display: "block", mb: 0.8 }}
            >
              Đặt Hàng Thành Công
            </Typography>
            <Typography
              variant="h3"
              className="font-serif"
              sx={{
                fontWeight: 800,
                color: "#1F1A16",
                fontSize: { xs: "1.8rem", md: "2.4rem" },
                mb: 1.5,
              }}
            >
              Cảm Ơn Quý Khách Đã Đặt Hàng Tại Mộc Mật!
            </Typography>
            <Typography variant="body2" sx={{ color: "#6B5A47", maxWidth: 540, mx: "auto", lineHeight: 1.6 }}>
              Mã đơn hàng của bạn là <strong style={{ color: "#1F1A16", fontFamily: "monospace" }}>#{confirmedOrder.id}</strong>. Bộ phận kho vận đang chuẩn bị đóng gói chống sốc 3 lớp để gửi tới quý khách sớm nhất.
            </Typography>
          </Box>

          {/* Tracking Progress Simulation */}
          <Box sx={{ bgcolor: "#FFFFFF", p: 3.5, borderRadius: 4, border: "1px solid #E8DEC9", mb: 3.5, boxShadow: "0 4px 16px rgba(0,0,0,0.02)" }}>
            <Typography variant="caption" sx={{ fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#92400E", display: "block", mb: 2.5 }}>
              Tiến Trình Đơn Hàng
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, textAlign: "center" }}>
              <Box>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    bgcolor: "#15803D",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 1,
                    fontSize: "0.85rem",
                    fontWeight: 800,
                  }}
                >
                  ✓
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1F1A16", fontSize: "0.85rem" }}>
                  Đã tiếp nhận
                </Typography>
                <Typography variant="caption" sx={{ color: "#8C7A65", display: "block" }}>
                  Hệ thống xác thực
                </Typography>
              </Box>

              <Box>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    bgcolor: "#D97706",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 1,
                    fontSize: "0.85rem",
                    fontWeight: 800,
                  }}
                >
                  2
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#92400E", fontSize: "0.85rem" }}>
                  Đang đóng gói
                </Typography>
                <Typography variant="caption" sx={{ color: "#8C7A65", display: "block" }}>
                  Bọc khí chống sốc 3 lớp
                </Typography>
              </Box>

              <Box>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    bgcolor: "#E5DCD0",
                    color: "#7B6E5C",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 1,
                    fontSize: "0.85rem",
                    fontWeight: 700,
                  }}
                >
                  3
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#8C7A65", fontSize: "0.85rem" }}>
                  Bàn giao shipper
                </Typography>
                <Typography variant="caption" sx={{ color: "#8C7A65", display: "block", fontFamily: "monospace" }}>
                  {confirmedOrder.trackingNumber}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* VietQR Box if VietQR selected */}
          {confirmedOrder.paymentMethod === "vietqr" && (
            <Box
              sx={{
                bgcolor: "#FAF3E8",
                p: 3.5,
                borderRadius: 4,
                border: "1px solid #DECDB8",
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: "center",
                gap: 3.5,
                mb: 3.5,
              }}
            >
              <Box
                sx={{
                  p: 2,
                  bgcolor: "#FFFFFF",
                  borderRadius: 3,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  border: "1px solid #E8DEC9",
                  textAlign: "center",
                  flexShrink: 0,
                }}
              >
                <Box
                  component="img"
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=2vcb_001100438899_${confirmedOrder.total}_${confirmedOrder.id}`}
                  alt="VietQR Chuyển Khoản Mộc Mật"
                  sx={{ width: 140, height: 140, mx: "auto", borderRadius: 1.5, display: "block" }}
                />
                <Typography variant="caption" sx={{ color: "#8C7A65", display: "block", mt: 1, fontSize: "0.72rem" }}>
                  Quét mã VietQR chuyển khoản
                </Typography>
              </Box>

              <Box sx={{ color: "#4A3E31", fontSize: "0.85rem", lineHeight: 1.8 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#1F1A16", mb: 0.5 }}>
                  Thông Tin Chuyển Khoản Ngân Hàng
                </Typography>
                <Typography variant="body2">
                  Ngân hàng: <strong>Vietcombank (VCB) - Chi nhánh Hoàn Kiếm</strong>
                </Typography>
                <Typography variant="body2">
                  Số tài khoản: <strong style={{ fontFamily: "monospace", color: "#92400E", fontSize: "1rem" }}>0011 0043 8899</strong>
                </Typography>
                <Typography variant="body2">
                  Chủ tài khoản: <strong>CONG TY TNHH MOC MAT VIET NAM</strong>
                </Typography>
                <Typography variant="body2">
                  Số tiền thanh toán: <strong style={{ color: "#92400E", fontWeight: 800 }}>{confirmedOrder.total.toLocaleString("vi-VN")}₫</strong>
                </Typography>
                <Typography variant="body2">
                  Nội dung chuyển khoản: <strong style={{ fontFamily: "monospace", backgroundColor: "#fff", padding: "2px 8px", borderRadius: 4, border: "1px solid #DECDB8" }}>{confirmedOrder.id}</strong>
                </Typography>
              </Box>
            </Box>
          )}

          {/* Itemized Order Receipt Card */}
          <Box sx={{ bgcolor: "#FFFFFF", p: 4, borderRadius: 4, border: "1px solid #E8DEC9", mb: 4, boxShadow: "0 4px 16px rgba(0,0,0,0.02)" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #F2ECE1", pb: 2, mb: 2.5 }}>
              <Typography variant="h6" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16" }}>
                Biên Nhận Đơn Hàng #{confirmedOrder.id}
              </Typography>
              <Typography variant="caption" sx={{ color: "#8C7A65" }}>
                Ngày đặt: {confirmedOrder.date}
              </Typography>
            </Box>

            {/* List of items */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 3 }}>
              {confirmedOrder.items.map((item: any, idx: number) => (
                <Box key={idx} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 1 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      component="img"
                      src={item.image || matong}
                      alt={item.name}
                      sx={{ width: 44, height: 44, borderRadius: 2, objectFit: "cover", bgcolor: "#F7F3EB" }}
                    />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: "#1F1A16" }}>
                        {item.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#8C7A65" }}>
                        Số lượng: {item.quantity} × {item.price.toLocaleString("vi-VN")}₫
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 800, color: "#1F1A16" }}>
                    {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Price Calculations */}
            <Box sx={{ borderTop: "1px solid #F2ECE1", pt: 2, display: "flex", flexDirection: "column", gap: 1, fontSize: "0.85rem", color: "#5C4D3C" }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2">Tạm tính hàng</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{confirmedOrder.subtotal.toLocaleString("vi-VN")}₫</Typography>
              </Box>
              {confirmedOrder.discount > 0 && (
                <Box sx={{ display: "flex", justifyContent: "space-between", color: "#15803D" }}>
                  <Typography variant="body2">Voucher giảm giá</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>-{confirmedOrder.discount.toLocaleString("vi-VN")}₫</Typography>
                </Box>
              )}
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2">Phí vận chuyển</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {confirmedOrder.shippingFee === 0 ? <span style={{ color: "#15803D" }}>Miễn phí</span> : `${confirmedOrder.shippingFee.toLocaleString("vi-VN")}₫`}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", pt: 1.5, borderTop: "1px solid #E8DEC9", alignItems: "center" }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#1F1A16" }}>Tổng thanh toán</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "#92400E" }}>
                  {confirmedOrder.total.toLocaleString("vi-VN")}₫
                </Typography>
              </Box>
            </Box>

            {/* Delivery address details */}
            <Box sx={{ mt: 3, p: 2, bgcolor: "#FAF7F2", borderRadius: 2.5, border: "1px solid #DECDB8", fontSize: "0.85rem", color: "#4A3E31" }}>
              <Typography variant="body2"><strong>Người nhận:</strong> {confirmedOrder.customerName} - {confirmedOrder.phone}</Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}><strong>Địa chỉ giao:</strong> {confirmedOrder.address}</Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <strong>Hình thức thanh toán:</strong> {confirmedOrder.paymentMethod === "cod" ? "Thanh toán tiền mặt khi nhận hàng (COD)" : "Chuyển khoản VietQR"}
              </Typography>
            </Box>
          </Box>

          {/* Action buttons */}
          <Box sx={{ display: "flex", gap: 2, flexDirection: { xs: "column", sm: "row" } }}>
            <Button
              onClick={() => window.print()}
              variant="outlined"
              startIcon={<Printer size={18} />}
              sx={{
                flex: 1,
                py: 1.5,
                borderRadius: 2.5,
                borderColor: "#DECDB8",
                color: "#241F1A",
                fontWeight: 700,
                bgcolor: "#FFFFFF",
                "&:hover": { bgcolor: "#F2ECE1" },
              }}
            >
              In biên nhận đơn hàng
            </Button>
            <Button
              component={NavLink}
              to="/orders"
              variant="contained"
              startIcon={<ShoppingBag size={18} />}
              className="honey-gradient"
              sx={{
                flex: 1,
                py: 1.5,
                borderRadius: 2.5,
                fontWeight: 700,
              }}
            >
              Xem đơn hàng của tôi
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  // ==========================================
  // VIEW 1 & 2: CART OR CHECKOUT
  // ==========================================
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#FDFBF7", pt: { xs: 18, md: 22 }, pb: 12 }}>
      <Container maxWidth="xl">
        {/* Step Indicator Header */}
        <Box sx={{ mb: 4, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
          <Box>
            <Typography
              variant="h3"
              className="font-serif"
              sx={{
                fontWeight: 800,
                color: "#1F1A16",
                fontSize: { xs: "2rem", md: "2.8rem" },
                mb: 0.5,
              }}
            >
              {currentStep === "cart" ? "Giỏ Hàng Của Bạn" : "Thanh Toán & Đặt Hàng"}
            </Typography>
            <Typography variant="body2" sx={{ color: "#6B5A47" }}>
              {currentStep === "cart"
                ? "Kiểm tra lại những hũ mật ong rừng nguyên chất bạn đã chọn."
                : "Hoàn tất đơn hàng để nhận mật ong rừng tươi mới đóng gói bảo đảm."}
            </Typography>
          </Box>

          {currentStep === "checkout" && (
            <Button
              onClick={() => setCurrentStep("cart")}
              variant="outlined"
              startIcon={<ArrowLeft size={16} />}
              sx={{
                borderRadius: 2.5,
                borderColor: "#DECDB8",
                color: "#6B5A47",
                fontWeight: 700,
                textTransform: "none",
                bgcolor: "#FFFFFF",
                "&:hover": { color: "#1F1A16", borderColor: "#92400E" },
              }}
            >
              Quay lại giỏ hàng
            </Button>
          )}
        </Box>

        {!isAuthenticated ? (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              px: 4,
              bgcolor: "#FFFFFF",
              borderRadius: 4,
              border: "1px solid #E8DEC9",
              maxWidth: 550,
              mx: "auto",
              boxShadow: "0 8px 24px rgba(0,0,0,0.03)",
            }}
          >
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                bgcolor: "#F6EFE2",
                color: "#92400E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2.5,
              }}
            >
              <ShoppingBag size={32} />
            </Box>
            <Typography variant="h5" className="font-serif" sx={{ fontWeight: 800, mb: 1, color: "#1F1A16" }}>
              Vui Lòng Đăng Nhập
            </Typography>
            <Typography variant="body2" sx={{ color: "#6B5A47", mb: 3.5, lineHeight: 1.6 }}>
              Đăng nhập để xem các sản phẩm trong giỏ hàng và đồng bộ đơn hàng trên mọi thiết bị.
            </Typography>
            <Button
              component={NavLink}
              to="/auth/login"
              variant="contained"
              className="honey-gradient"
              sx={{ px: 4, py: 1.4, borderRadius: 2.5, fontWeight: 700 }}
            >
              Đăng Nhập Ngay
            </Button>
          </Box>
        ) : loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
            <CircularProgress sx={{ color: "#92400E" }} />
          </Box>
        ) : cartItems.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 10,
              px: 4,
              bgcolor: "#FFFFFF",
              borderRadius: 4,
              border: "1px solid #E8DEC9",
              maxWidth: 550,
              mx: "auto",
              boxShadow: "0 8px 24px rgba(0,0,0,0.03)",
            }}
          >
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                bgcolor: "#F6EFE2",
                color: "#92400E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2.5,
              }}
            >
              <ShoppingBag size={32} />
            </Box>
            <Typography variant="h5" className="font-serif" sx={{ fontWeight: 800, mb: 1, color: "#1F1A16" }}>
              Giỏ Hàng Đang Trống
            </Typography>
            <Typography variant="body2" sx={{ color: "#6B5A47", mb: 3.5, lineHeight: 1.6 }}>
              Hãy lựa chọn những hũ mật ong rừng thượng hạng để bồi bổ sức khỏe cho bạn và gia đình.
            </Typography>
            <Button
              component={NavLink}
              to="/products"
              variant="contained"
              className="honey-gradient"
              sx={{ px: 4, py: 1.4, borderRadius: 2.5, fontWeight: 700 }}
            >
              Khám Phá Sản Phẩm Ngay
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: currentStep === "cart" ? "7fr 5fr" : "7fr 5fr" }, gap: 4 }}>
            {/* =========================================
                LEFT COLUMN: CART ITEMS (STEP 1) OR CHECKOUT FORM (STEP 2)
            ========================================= */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {currentStep === "cart" ? (
                <>
                  {/* Free Shipping Progress Bar (Clone Mộc Mật) */}
                  <Box
                    sx={{
                      bgcolor: "#FAF4EA",
                      p: 2.5,
                      borderRadius: 3.5,
                      border: "1px solid #E8DEC9",
                    }}
                  >
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1, fontSize: "0.85rem" }}>
                      {isFreeShipEligible ? (
                        <Typography variant="body2" sx={{ color: "#15803D", fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}>
                          <ShieldCheck size={18} /> Đã đủ điều kiện MIỄN PHÍ VẬN CHUYỂN TOÀN QUỐC
                        </Typography>
                      ) : (
                        <Typography variant="body2" sx={{ color: "#6B5A47" }}>
                          Mua thêm <strong style={{ color: "#92400E" }}>{remainingForFreeShip.toLocaleString("vi-VN")}₫</strong> để được Freeship
                        </Typography>
                      )}
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "#92400E" }}>
                        {progressPercent}%
                      </Typography>
                    </Box>
                    <Box sx={{ width: "100%", bgcolor: "#E4D8C3", height: 7, borderRadius: 4, overflow: "hidden" }}>
                      <Box
                        sx={{
                          height: "100%",
                          width: `${progressPercent}%`,
                          bgcolor: "#D97706",
                          borderRadius: 4,
                          transition: "width 0.4s ease",
                        }}
                      />
                    </Box>
                  </Box>

                  {/* Cart Items List */}
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {cartItems.map((item, index) => {
                      const price = getItemPrice(item);
                      const title = getItemTitle(item);
                      const image = getItemImage(item);
                      const id = getItemId(item, index);
                      const qty = item.quantity || 1;

                      return (
                        <Box
                          key={id}
                          sx={{
                            display: "flex",
                            gap: 2.5,
                            p: 2.5,
                            bgcolor: "#FFFFFF",
                            borderRadius: 3.5,
                            border: "1px solid #EBE3D5",
                            transition: "all 0.2s",
                            "&:hover": { borderColor: "#D9C4A6", boxShadow: "0 4px 16px rgba(0,0,0,0.02)" },
                          }}
                        >
                          <Box
                            component="img"
                            src={image}
                            alt={title}
                            onError={(e: any) => {
                              e.currentTarget.src = matong;
                            }}
                            sx={{
                              width: 90,
                              height: 90,
                              borderRadius: 2.5,
                              objectFit: "cover",
                              bgcolor: "#F7F3EB",
                              flexShrink: 0,
                            }}
                          />

                          <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                              <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#1F1A16", lineHeight: 1.3 }}>
                                  {title}
                                </Typography>
                                <Typography variant="caption" sx={{ color: "#8C7A65", display: "block", mt: 0.5 }}>
                                  Đặc sản rừng Sơn Động • 100% tự nhiên
                                </Typography>
                              </Box>

                              <IconButton
                                size="small"
                                onClick={() => handleRemoveItem(item)}
                                sx={{ color: "#A29480", "&:hover": { color: "#DC2626" } }}
                                title="Xóa khỏi giỏ"
                              >
                                <Trash2 size={16} />
                              </IconButton>
                            </Box>

                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2, pt: 1.5, borderTop: "1px solid #F2ECE1" }}>
                              {/* Quantity Stepper */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  border: "1px solid #DECDB8",
                                  borderRadius: 2,
                                  bgcolor: "#FAF7F2",
                                  overflow: "hidden",
                                }}
                              >
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateQuantity(item, qty - 1)}
                                  sx={{ p: 0.8, color: "#5C4D3C", borderRadius: 0 }}
                                >
                                  <Minus size={14} />
                                </IconButton>
                                <Typography sx={{ px: 1.8, fontSize: "0.85rem", fontWeight: 700, minWidth: 28, textAlign: "center" }}>
                                  {qty}
                                </Typography>
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateQuantity(item, qty + 1)}
                                  sx={{ p: 0.8, color: "#5C4D3C", borderRadius: 0 }}
                                >
                                  <Plus size={14} />
                                </IconButton>
                              </Box>

                              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#92400E" }}>
                                {(price * qty).toLocaleString("vi-VN")}₫
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </>
              ) : (
                /* =========================================
                   STEP 2: CHECKOUT FORM (CLONE MỘC MẬT)
                ========================================= */
                <>
                  {/* Section 1: Customer & Shipping Address */}
                  <Box sx={{ bgcolor: "#FFFFFF", p: 3.5, borderRadius: 3.5, border: "1px solid #E8DEC9", display: "flex", flexDirection: "column", gap: 2.5 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <UserIcon size={18} color="#92400E" />
                        <Typography variant="subtitle1" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16" }}>
                          Thông Tin Người Nhận
                        </Typography>
                        {selectedAddress?.is_default && (
                          <Chip label="Mặc định" size="small" sx={{ bgcolor: "#F6EFE2", color: "#92400E", fontWeight: 800, height: 22, fontSize: "0.72rem" }} />
                        )}
                      </Box>

                      {addresses.length > 0 && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setShowAddForm(false);
                            setAddressModalOpen(true);
                          }}
                          sx={{
                            borderRadius: 2,
                            borderColor: "#DECDB8",
                            color: "#92400E",
                            fontWeight: 700,
                            textTransform: "none",
                            fontSize: "0.8rem",
                          }}
                        >
                          Thay đổi / Quản lý sổ địa chỉ
                        </Button>
                      )}
                    </Box>

                    {selectedAddress ? (
                      /* Display Selected Default Address */
                      (() => {
                        const parsed = parseAddressParts(selectedAddress.full_address);
                        const dName = selectedAddress.recipient_name || parsed.name || user?.name || "Người nhận";
                        const dPhone = selectedAddress.phone || parsed.phone || (user as any)?.phone_number || "Chưa có SĐT";
                        const dAddr = parsed.address || selectedAddress.full_address;

                        return (
                          <Box
                            sx={{
                              bgcolor: "#FAF3E8",
                              p: 2.5,
                              borderRadius: 3,
                              border: "1.5px solid #92400E",
                            }}
                          >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.8 }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#1F1A16" }}>
                                {dName}
                              </Typography>
                              <Typography variant="body2" sx={{ color: "#6B5A47", fontWeight: 700 }}>
                                • {dPhone}
                              </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ color: "#6B5A47", lineHeight: 1.5 }}>
                              {dAddr}
                            </Typography>
                          </Box>
                        );
                      })()
                    ) : (
                      /* Form if no address saved */
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <Alert severity="info" sx={{ borderRadius: 2, fontSize: "0.82rem" }}>
                          Bạn chưa có địa chỉ nhận hàng. Địa chỉ bên dưới sẽ được lưu và đánh dấu làm <strong>địa chỉ mặc định (is_default = true)</strong> cho tài khoản của bạn.
                        </Alert>

                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                          <TextField
                            label="Họ và tên người nhận *"
                            required
                            fullWidth
                            size="small"
                            value={recipientName}
                            onChange={(e) => setRecipientName(e.target.value)}
                            placeholder="Nguyễn Văn A"
                          />
                          <TextField
                            label="Số điện thoại nhận hàng *"
                            required
                            fullWidth
                            size="small"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="0912 345 678"
                          />
                        </Box>

                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" }, gap: 2 }}>
                          <TextField
                            label="Địa chỉ chi tiết (số nhà, đường) *"
                            required
                            fullWidth
                            size="small"
                            value={shippingAddress}
                            onChange={(e) => setShippingAddress(e.target.value)}
                            placeholder="Số 45 Tràng Tiền"
                          />
                          <TextField
                            label="Tỉnh / Thành phố *"
                            required
                            fullWidth
                            size="small"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Hà Nội / Bắc Giang"
                          />
                        </Box>
                      </Box>
                    )}

                    <TextField
                      label="Ghi chú cho shipper (tùy chọn)"
                      fullWidth
                      size="small"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ví dụ: Giao vào giờ hành chính, gọi trước khi giao..."
                    />
                  </Box>

                  {/* Section 2: Shipping Method (Clone Mộc Mật) */}
                  <Box sx={{ bgcolor: "#FFFFFF", p: 3.5, borderRadius: 3.5, border: "1px solid #E8DEC9", display: "flex", flexDirection: "column", gap: 2 }}>
                    <Typography variant="subtitle1" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", display: "flex", alignItems: "center", gap: 1 }}>
                      <Truck size={18} color="#92400E" /> Phương Thức Vận Chuyển
                    </Typography>

                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                      <Box
                        onClick={() => setShippingMethod("standard")}
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          cursor: "pointer",
                          border: "1.5px solid",
                          borderColor: shippingMethod === "standard" ? "#92400E" : "#DECDB8",
                          bgcolor: shippingMethod === "standard" ? "#FAF3E8" : "#FAF8F3",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1F1A16" }}>
                            Giao Tiêu Chuẩn (2-4 ngày)
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#7B6E5C", display: "block" }}>
                            Miễn phí khi đơn từ 500.000₫
                          </Typography>
                        </Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#92400E" }}>
                          {baseShippingFee === 0 ? "0₫" : "30.000₫"}
                        </Typography>
                      </Box>

                      <Box
                        onClick={() => setShippingMethod("express")}
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          cursor: "pointer",
                          border: "1.5px solid",
                          borderColor: shippingMethod === "express" ? "#92400E" : "#DECDB8",
                          bgcolor: shippingMethod === "express" ? "#FAF3E8" : "#FAF8F3",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1F1A16" }}>
                            Giao Hỏa Tốc (2-4 giờ)
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#7B6E5C", display: "block" }}>
                            Giao gấp ưu tiên
                          </Typography>
                        </Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#92400E" }}>
                          {(baseShippingFee + 25000).toLocaleString("vi-VN")}₫
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* Section 3: Payment Method (Clone Mộc Mật) */}
                  <Box sx={{ bgcolor: "#FFFFFF", p: 3.5, borderRadius: 3.5, border: "1px solid #E8DEC9", display: "flex", flexDirection: "column", gap: 2 }}>
                    <Typography variant="subtitle1" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", display: "flex", alignItems: "center", gap: 1 }}>
                      <CreditCard size={18} color="#92400E" /> Phương Thức Thanh Toán
                    </Typography>

                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <Box
                        onClick={() => setPaymentMethod("cod")}
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          cursor: "pointer",
                          border: "1.5px solid",
                          borderColor: paymentMethod === "cod" ? "#92400E" : "#DECDB8",
                          bgcolor: paymentMethod === "cod" ? "#FAF3E8" : "#FAF8F3",
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1F1A16" }}>
                          Thanh toán khi nhận hàng (COD)
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#7B6E5C", display: "block", mt: 0.5 }}>
                          Quý khách được mở hộp kiểm tra đúng mật ong nguyên vẹn trước khi thanh toán.
                        </Typography>
                      </Box>

                      <Box
                        onClick={() => setPaymentMethod("vietqr")}
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          cursor: "pointer",
                          border: "1.5px solid",
                          borderColor: paymentMethod === "vietqr" ? "#92400E" : "#DECDB8",
                          bgcolor: paymentMethod === "vietqr" ? "#FAF3E8" : "#FAF8F3",
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1F1A16" }}>
                          Chuyển khoản VietQR 24/7 (Khuyên dùng)
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#7B6E5C", display: "block", mt: 0.5 }}>
                          Quét mã QR tự động điền số tiền và nội dung, xử lý đơn nhanh ưu tiên.
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </>
              )}
            </Box>

            {/* =========================================
                RIGHT COLUMN: ORDER SUMMARY & VOUCHER
            ========================================= */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <Box sx={{ bgcolor: "#FFFFFF", p: 3.5, borderRadius: 3.5, border: "1px solid #E8DEC9", boxShadow: "0 4px 16px rgba(0,0,0,0.02)" }}>
                <Typography variant="subtitle1" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16", borderBottom: "1px solid #F2ECE1", pb: 2, mb: 2.5 }}>
                  Tóm Tắt Đơn Hàng ({cartItems.length} món)
                </Typography>

                {/* In checkout step: show item preview list */}
                {currentStep === "checkout" && (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, maxElevation: 240, overflowY: "auto", mb: 2.5, pr: 0.5 }}>
                    {cartItems.map((item, idx) => (
                      <Box key={idx} sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                        <Box
                          component="img"
                          src={getItemImage(item)}
                          alt={getItemTitle(item)}
                          sx={{ width: 44, height: 44, borderRadius: 2, objectFit: "cover", bgcolor: "#F7F3EB" }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" noWrap sx={{ fontWeight: 700, color: "#1F1A16" }}>
                            {getItemTitle(item)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#8C7A65" }}>
                            Số lượng: {item.quantity || 1}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: "#92400E" }}>
                          {(getItemPrice(item) * (item.quantity || 1)).toLocaleString("vi-VN")}₫
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                )}

                {/* Voucher Code Box */}
                <Box sx={{ borderTop: "1px solid #F2ECE1", pt: 2, mb: 2.5 }}>
                  <Box component="form" onSubmit={handleApplyPromo} sx={{ display: "flex", gap: 1 }}>
                    <TextField
                      size="small"
                      placeholder="Mã giảm giá"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      sx={{
                        flex: 1,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 2,
                          bgcolor: "#FAF8F3",
                          fontFamily: "monospace",
                          textTransform: "uppercase",
                          fontSize: "0.85rem",
                        },
                      }}
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      sx={{
                        bgcolor: "#241F1A",
                        color: "#FFFFFF",
                        fontWeight: 700,
                        borderRadius: 2,
                        px: 2.5,
                        textTransform: "none",
                        "&:hover": { bgcolor: "#3D342B" },
                      }}
                    >
                      Áp dụng
                    </Button>
                  </Box>
                  {promoMsg && (
                    <Typography variant="caption" sx={{ color: appliedPromo ? "#15803D" : "#DC2626", fontWeight: 600, display: "block", mt: 0.8 }}>
                      {promoMsg}
                    </Typography>
                  )}
                </Box>

                {/* Calculation breakdown */}
                <Box sx={{ borderTop: "1px solid #F2ECE1", pt: 2, display: "flex", flexDirection: "column", gap: 1.5, fontSize: "0.85rem", color: "#5C4D3C" }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="body2">Tạm tính hàng</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{rawSubtotal.toLocaleString("vi-VN")}₫</Typography>
                  </Box>

                  {discountAmount > 0 && (
                    <Box sx={{ display: "flex", justifyContent: "space-between", color: "#15803D" }}>
                      <Typography variant="body2">Voucher giảm giá</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>-{discountAmount.toLocaleString("vi-VN")}₫</Typography>
                    </Box>
                  )}

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="body2">Phí vận chuyển</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {shippingFee === 0 ? <span style={{ color: "#15803D" }}>Miễn phí</span> : `${shippingFee.toLocaleString("vi-VN")}₫`}
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between", pt: 2, borderTop: "1px solid #E8DEC9", alignItems: "center" }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#1F1A16" }}>Tổng thanh toán</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: "#92400E" }}>
                      {finalTotal.toLocaleString("vi-VN")}₫
                    </Typography>
                  </Box>
                </Box>

                {/* Big Action CTA Button */}
                {currentStep === "cart" ? (
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => setCurrentStep("checkout")}
                    endIcon={<ArrowRight size={18} />}
                    className="honey-gradient"
                    sx={{
                      mt: 3,
                      py: 1.6,
                      borderRadius: 3,
                      fontSize: "0.95rem",
                      fontWeight: 800,
                      textTransform: "none",
                      boxShadow: "0 6px 18px rgba(146, 64, 14, 0.25)",
                    }}
                  >
                    Tiến Hành Thanh Toán
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    fullWidth
                    disabled={processingOrder}
                    onClick={handlePlaceOrder}
                    endIcon={processingOrder ? <CircularProgress size={18} color="inherit" /> : <ShieldCheck size={18} />}
                    className="honey-gradient"
                    sx={{
                      mt: 3,
                      py: 1.6,
                      borderRadius: 3,
                      fontSize: "0.95rem",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      boxShadow: "0 6px 18px rgba(146, 64, 14, 0.25)",
                    }}
                  >
                    {processingOrder ? "Đang xử lý đơn..." : `Xác Nhận Đặt Hàng (${finalTotal.toLocaleString("vi-VN")}₫)`}
                  </Button>
                )}

                {/* Trust badge */}
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mt: 2.5, color: "#8C7A65", fontSize: "0.78rem" }}>
                  <ShieldCheck size={16} color="#15803D" />
                  <Typography variant="caption" sx={{ color: "#8C7A65", fontWeight: 600 }}>
                    Cam kết mật ong nguyên chất 100% · Đổi trả miễn phí
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Container>

      {/* =========================================
          DIALOG: ADDRESS MANAGEMENT MODAL
      ========================================= */}
      <Dialog
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, p: 1, bgcolor: "#FDFBF7" } }}
      >
        <DialogTitle sx={{ fontWeight: 800, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" className="font-serif" sx={{ fontWeight: 800, color: "#1F1A16" }}>
            Sổ Địa Chỉ Nhận Hàng
          </Typography>
          <Button
            size="small"
            variant="contained"
            onClick={() => setShowAddForm(!showAddForm)}
            className="honey-gradient"
            sx={{ borderRadius: 2, fontWeight: 700, textTransform: "none", fontSize: "0.78rem" }}
          >
            {showAddForm ? "Đóng Form" : "+ Thêm Địa Chỉ Mới"}
          </Button>
        </DialogTitle>
        <DialogContent dividers>
          {showAddForm && (
            <Box
              component="form"
              onSubmit={handleCreateNewAddress}
              sx={{
                mb: 3,
                p: 2.5,
                bgcolor: "#FFFFFF",
                borderRadius: 3,
                display: "flex",
                flexDirection: "column",
                gap: 2,
                border: "1px solid #E8DEC9",
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#92400E" }}>
                Thêm Địa Chỉ Nhận Hàng Mới
              </Typography>
              <TextField
                label="Họ và tên người nhận *"
                required
                fullWidth
                size="small"
                value={newRecipientName}
                onChange={(e) => setNewRecipientName(e.target.value)}
                placeholder="VD: Nguyễn Văn A"
              />
              <TextField
                label="Số điện thoại nhận hàng *"
                required
                fullWidth
                size="small"
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="VD: 0912 345 678"
              />
              <TextField
                label="Địa chỉ nhận hàng chi tiết *"
                required
                fullWidth
                multiline
                rows={2}
                value={newFullAddress}
                onChange={(e) => setNewFullAddress(e.target.value)}
                placeholder="Số nhà, đường, thôn/xã, huyện/tỉnh..."
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={newIsDefault}
                    onChange={(e) => setNewIsDefault(e.target.checked)}
                    sx={{ color: "#92400E", "&.Mui-checked": { color: "#92400E" } }}
                  />
                }
                label={<Typography variant="body2" sx={{ fontWeight: 600, color: "#4A3E31" }}>Đặt làm địa chỉ mặc định (is_default)</Typography>}
              />
              <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                <Button size="small" onClick={() => setShowAddForm(false)} sx={{ fontWeight: 600 }}>
                  Hủy
                </Button>
                <Button
                  size="small"
                  type="submit"
                  variant="contained"
                  disabled={savingNewAddress}
                  className="honey-gradient"
                  sx={{ fontWeight: 700, borderRadius: 2, px: 2.5 }}
                >
                  {savingNewAddress ? "Đang lưu..." : "Lưu địa chỉ"}
                </Button>
              </Box>
            </Box>
          )}

          {addresses.length === 0 ? (
            <Box sx={{ py: 4, textAlign: "center" }}>
              <Typography variant="body2" sx={{ color: "#8C7A65" }}>
                Chưa có địa chỉ nào trong sổ. Hãy nhấn "+ Thêm Địa Chỉ Mới" ở góc trên.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {addresses.map((addr) => {
                const parsed = parseAddressParts(addr.full_address);
                const isSelected = selectedAddress?.id === addr.id;
                const isDef = Boolean(addr.is_default);
                const dName = addr.recipient_name || parsed.name || user?.name || "Người nhận";
                const dPhone = addr.phone || parsed.phone || (user as any)?.phone_number || "Chưa có SĐT";
                const dAddr = parsed.address || addr.full_address;

                return (
                  <Box
                    key={addr.id}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      bgcolor: isSelected ? "#FAF3E8" : "#FFFFFF",
                      border: "1.5px solid",
                      borderColor: isSelected ? "#92400E" : "#E8DEC9",
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                    }}
                  >
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#1F1A16" }}>
                          {dName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#8C7A65", fontWeight: 700 }}>
                          • {dPhone}
                        </Typography>
                        {isDef && (
                          <Chip label="Mặc định" size="small" sx={{ bgcolor: "#F6EFE2", color: "#92400E", height: 20, fontSize: "0.7rem", fontWeight: 800 }} />
                        )}
                      </Box>

                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteAddress(Number(addr.id))}
                        title="Xóa địa chỉ"
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </Box>

                    <Typography variant="body2" sx={{ color: "#6B5A47", lineHeight: 1.5 }}>
                      {dAddr}
                    </Typography>

                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pt: 1, borderTop: "1px dashed rgba(0,0,0,0.08)" }}>
                      {!isDef ? (
                        <Button
                          size="small"
                          onClick={() => handleSetDefaultAddress(Number(addr.id))}
                          sx={{ fontWeight: 600, fontSize: "0.78rem", textTransform: "none", color: "#92400E" }}
                        >
                          Đặt làm mặc định
                        </Button>
                      ) : (
                        <Typography variant="caption" sx={{ color: "#92400E", fontWeight: 700 }}>
                          ✓ Địa chỉ mặc định
                        </Typography>
                      )}

                      <Button
                        size="small"
                        variant={isSelected ? "contained" : "outlined"}
                        onClick={() => {
                          setSelectedAddress(addr);
                          setAddressModalOpen(false);
                        }}
                        className={isSelected ? "honey-gradient" : ""}
                        sx={{ ml: "auto", fontWeight: 700, borderRadius: 2, textTransform: "none" }}
                      >
                        {isSelected ? "✓ Đang chọn" : "Giao tới địa chỉ này"}
                      </Button>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAddressModalOpen(false)} sx={{ fontWeight: 700, color: "#6B5A47" }}>
            Đóng
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: "100%", borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

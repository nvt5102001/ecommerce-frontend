import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  TextField,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Checkbox,
  CircularProgress,
  Snackbar,
  Alert,
  Tooltip,
  Divider,
} from "@mui/material";
import { NavLink, useNavigate } from "react-router-dom";
import { Icon } from "../../assets/icon";
import { useAuth } from "../../context/AuthContext";
import { addressService } from "../../services";
import type { Address } from "../../services";

export const AddressManagement: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Add / Edit Dialog
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formName, setFormName] = useState<string>("");
  const [formPhone, setFormPhone] = useState<string>("");
  const [formAddress, setFormAddress] = useState<string>("");
  const [formIsDefault, setFormIsDefault] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // Delete Confirm Dialog
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: number | null }>({
    open: false,
    id: null,
  });

  // Toast
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: "success" | "error" | "info" }>({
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

  const loadAddresses = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await addressService.getAddresses();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching addresses:", err);
      setToast({
        open: true,
        message: "Không thể tải danh sách địa chỉ. Vui lòng thử lại sau.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormName(user?.name || "");
    setFormPhone(user?.phone || (user as any)?.phone_number || "");
    setFormAddress("");
    setFormIsDefault(addresses.length === 0);
    setModalOpen(true);
  };

  const handleOpenEdit = (addr: Address) => {
    setEditingId(Number(addr.id));
    const parsed = parseAddressParts(addr.full_address);
    setFormName(addr.recipient_name || parsed.name || "");
    setFormPhone(addr.phone || parsed.phone || "");
    setFormAddress(parsed.address || addr.full_address || "");
    setFormIsDefault(Boolean(addr.is_default));
    setModalOpen(true);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setToast({ open: true, message: "Vui lòng nhập họ tên người nhận.", severity: "error" });
      return;
    }
    const cleanPhone = formPhone.trim().replace(/\s+/g, "");
    if (!cleanPhone || cleanPhone.length < 9) {
      setToast({ open: true, message: "Vui lòng nhập số điện thoại hợp lệ (tối thiểu 9 số).", severity: "error" });
      return;
    }
    if (!formAddress.trim()) {
      setToast({ open: true, message: "Vui lòng nhập địa chỉ nhận hàng chi tiết.", severity: "error" });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        recipient_name: formName.trim(),
        name: formName.trim(),
        phone: cleanPhone,
        phone_number: cleanPhone,
        full_address: formAddress.trim(),
        address: formAddress.trim(),
        is_default: formIsDefault,
      };

      if (editingId) {
        await addressService.updateAddress(editingId, payload);
        setToast({ open: true, message: "Đã cập nhật địa chỉ thành công!", severity: "success" });
      } else {
        await addressService.createAddress(payload);
        setToast({ open: true, message: "Đã thêm địa chỉ mới thành công!", severity: "success" });
      }

      setModalOpen(false);
      await loadAddresses();
    } catch (err: any) {
      console.error("Save address error:", err);
      setToast({
        open: true,
        message: err?.response?.data?.error || "Không thể lưu địa chỉ. Vui lòng thử lại.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (addrId?: number) => {
    if (!addrId) return;
    try {
      await addressService.setDefaultAddress(addrId);
      setToast({ open: true, message: "Đã đặt làm địa chỉ mặc định thành công!", severity: "success" });
      await loadAddresses();
    } catch (err: any) {
      console.error("Set default error:", err);
      setToast({
        open: true,
        message: err?.response?.data?.error || "Không thể đặt làm mặc định.",
        severity: "error",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.id) return;
    try {
      await addressService.deleteAddress(deleteDialog.id);
      setToast({ open: true, message: "Đã xóa địa chỉ thành công!", severity: "success" });
      setDeleteDialog({ open: false, id: null });
      await loadAddresses();
    } catch (err: any) {
      console.error("Delete address error:", err);
      setToast({
        open: true,
        message: err?.response?.data?.error || "Không thể xóa địa chỉ.",
        severity: "error",
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <Container maxWidth="md" sx={{ pt: { xs: 20, md: 24 }, pb: 12, textAlign: "center" }}>
        <Paper elevation={0} sx={{ p: 6, borderRadius: 4, bgcolor: "surfaceContainerLow" }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
            Vui lòng đăng nhập
          </Typography>
          <Typography variant="body1" sx={{ color: "text.secondary", mb: 3 }}>
            Đăng nhập tài khoản để quản lý sổ địa chỉ nhận hàng của bạn.
          </Typography>
          <Button
            component={NavLink}
            to="/auth/login"
            variant="contained"
            className="honey-gradient"
            sx={{ px: 4, py: 1.5, borderRadius: 2.5, fontWeight: 700 }}
          >
            Đăng Nhập Ngay
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 18, md: 22 }, pb: 12 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: "flex", justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, flexDirection: { xs: "column", sm: "row" }, gap: 2 }}>
        <Box>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.8rem", md: "2.4rem" },
              color: "primary.main",
              fontFamily: '"Be Vietnam Pro", sans-serif',
              mb: 0.5,
            }}
          >
            Sổ Địa Chỉ Của Tôi
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Quản lý danh sách địa chỉ nhận hàng để thanh toán nhanh chóng hơn.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            component={NavLink}
            to="/carts"
            variant="outlined"
            startIcon={<Icon.ShoppingCartIcon />}
            sx={{ borderRadius: 2.5, fontWeight: 600 }}
          >
            Về Giỏ Hàng
          </Button>
          <Button
            variant="contained"
            startIcon={<Icon.AddIcon />}
            onClick={handleOpenAdd}
            className="honey-gradient"
            sx={{ borderRadius: 2.5, fontWeight: 700, px: 2.5 }}
          >
            + Thêm Địa Chỉ Mới
          </Button>
        </Box>
      </Box>

      {/* Main Content */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : addresses.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            borderRadius: 4,
            bgcolor: "surfaceContainerLow",
            border: "1px dashed",
            borderColor: "outlineVariant",
            textAlign: "center",
          }}
        >
          <Icon.LocationOnIcon sx={{ fontSize: 48, color: "primary.main", mb: 2, opacity: 0.7 }} />
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
            Chưa có địa chỉ nào được lưu
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 3, maxWidth: 450, mx: "auto" }}>
            Thêm địa chỉ nhận hàng đầu tiên của bạn để thuận tiện khi đặt mua các sản phẩm đặc sản hảo hạng.
          </Typography>
          <Button
            variant="contained"
            startIcon={<Icon.AddIcon />}
            onClick={handleOpenAdd}
            className="honey-gradient"
            sx={{ borderRadius: 2.5, fontWeight: 700, px: 3, py: 1.2 }}
          >
            Thêm Địa Chỉ Ngay
          </Button>
        </Paper>
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
          {addresses.map((addr) => {
            const parsed = parseAddressParts(addr.full_address);
            const displayName = addr.recipient_name || parsed.name || user?.name || "Người nhận";
            const displayPhone = addr.phone || parsed.phone || (user as any)?.phone_number || "Chưa có SĐT";
            const displayAddr = parsed.address || addr.full_address;
            const isDef = Boolean(addr.is_default);

            return (
              <Paper
                key={addr.id}
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3.5,
                  bgcolor: "surfaceContainerLowest",
                  border: "1.5px solid",
                  borderColor: isDef ? "primary.main" : "outlineVariant",
                  boxShadow: isDef ? "0 4px 18px rgba(146, 64, 14, 0.08)" : "none",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "all 0.2s",
                  "&:hover": { borderColor: "primary.main" },
                }}
              >
                <Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5, gap: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "text.primary" }}>
                        {displayName}
                      </Typography>
                      {isDef && (
                        <Chip
                          label="Địa chỉ mặc định"
                          size="small"
                          color="primary"
                          sx={{ fontWeight: 800, height: 24, fontSize: "0.75rem" }}
                        />
                      )}
                    </Box>

                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <Tooltip title="Chỉnh sửa">
                        <IconButton size="small" onClick={() => handleOpenEdit(addr)} sx={{ color: "primary.main" }}>
                          <Icon.EditIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setDeleteDialog({ open: true, id: Number(addr.id) })}
                        >
                          <Icon.DeleteIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 600, mb: 1 }}>
                    Số điện thoại: <strong>{displayPhone}</strong>
                  </Typography>

                  <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.6 }}>
                    Địa chỉ: {displayAddr}
                  </Typography>
                </Box>

                <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid", borderColor: "outlineVariant", display: "flex", justifyContent: "flex-end" }}>
                  {!isDef ? (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleSetDefault(addr.id)}
                      sx={{ borderRadius: 2, fontWeight: 700, textTransform: "none" }}
                    >
                      Đặt làm mặc định
                    </Button>
                  ) : (
                    <Typography variant="caption" sx={{ color: "primary.main", fontWeight: 700 }}>
                      ✓ Đang dùng làm mặc định khi đặt hàng
                    </Typography>
                  )}
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}

      {/* Dialog Add / Edit Address */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}
      >
        <Box component="form" onSubmit={handleSaveAddress}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            {editingId ? "Chỉnh Sửa Địa Chỉ" : "Thêm Địa Chỉ Nhận Hàng Mới"}
          </DialogTitle>
          <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 2 }}>
            <TextField
              label="Họ và tên người nhận *"
              required
              fullWidth
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="VD: Nguyễn Văn A"
            />

            <TextField
              label="Số điện thoại nhận hàng *"
              required
              fullWidth
              type="tel"
              value={formPhone}
              onChange={(e) => setFormPhone(e.target.value)}
              placeholder="VD: 0912 345 678"
            />

            <TextField
              label="Địa chỉ nhận hàng chi tiết *"
              required
              fullWidth
              multiline
              rows={3}
              value={formAddress}
              onChange={(e) => setFormAddress(e.target.value)}
              placeholder="Số nhà, tên đường, thôn/xã, huyện/tỉnh..."
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={formIsDefault}
                  onChange={(e) => setFormIsDefault(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Đặt làm địa chỉ nhận hàng mặc định (is_default)
                </Typography>
              }
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setModalOpen(false)} sx={{ fontWeight: 700 }}>
              Hủy
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              className="honey-gradient"
              sx={{ fontWeight: 700, borderRadius: 2, px: 3 }}
            >
              {saving ? "Đang lưu..." : editingId ? "Lưu thay đổi" : "Lưu địa chỉ"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null })}
        PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "error.main" }}>
          Xác Nhận Xóa Địa Chỉ
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Bạn có chắc chắn muốn xóa địa chỉ nhận hàng này?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })} sx={{ fontWeight: 700 }}>
            Hủy
          </Button>
          <Button variant="contained" color="error" onClick={handleDelete} sx={{ fontWeight: 700, borderRadius: 2 }}>
            Xác nhận xóa
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

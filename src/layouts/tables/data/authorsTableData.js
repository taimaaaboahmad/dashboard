import { useEffect, useState } from "react";
import axios from "axios";
import storeModule from "store/index";

import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDAvatar from "components/MDAvatar";
import MDBadge from "components/MDBadge";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";
import PropTypes from "prop-types";
import defaultAvatar from "assets/images/team-2.jpg";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  p: 2,
  maxWidth: "90%",
  maxHeight: "90%",
};

export default function data() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", content: "" });
  const store = storeModule.store;

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setSnackbar({ open: true, color: "error", content: "لم يتم العثور على رمز المصادقة." });
        return;
      }
      const response = await axios.get(`${store.API_URL}/Admin/showRequests`, {
        headers: { "x-jwt": token },
      });

      if (Array.isArray(response.data)) {
        setRequests(response.data);
      } else {
        setRequests([]);
      }
    } catch (error) {
      if (error.response.data !== "didnot found") {
        setSnackbar({ open: true, color: "error", content: "فشل في جلب الطلبات." });
      }
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleOpenModal = (imageName) => {
    const imageUrl = `${store.IMAGE_URL}/${imageName}`;
    setSelectedImage(imageUrl);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedImage("");
  };

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const updateRequestStatus = async (requestId, accepted) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setSnackbar({
          open: true,
          color: "error",
          content: "لم يتم العثور على رمز المصادقة.",
        });
      }

      await axios.put(
        `${store.API_URL}/Admin/changePermissions/${requestId}`,
        { status: accepted },
        { headers: { "x-jwt": token } }
      );

      setRequests((prevRequests) =>
        prevRequests.map((req) =>
          req._id === requestId ? { ...req, accepted: accepted, reviewed: true } : req
        )
      );

      setSnackbar({
        open: true,
        color: "success",
        content: `تم ${accepted ? "قبول" : "رفض"} الطلب بنجاح.`,
      });
    } catch (error) {
      void error;
      setSnackbar({
        open: true,
        color: "error",
        content: `فشل في ${accepted ? "قبول" : "رفض"} الطلب.`,
      });
    }
  };
  const User = ({ userId, userName }) => (
    <MDBox display="flex" alignItems="center" lineHeight={1}>
      <MDAvatar src={defaultAvatar} name={userId} size="sm" />
      <MDBox ml={2} lineHeight={1}>
        <MDTypography display="block" variant="button" fontWeight="medium">
          {userName}
        </MDTypography>
        <MDTypography variant="caption">{userId}</MDTypography>
      </MDBox>
    </MDBox>
  );
  User.propTypes = {
    userId: PropTypes.string.isRequired,
    userName: PropTypes.string.isRequired,
  };
  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "2-digit", day: "2-digit" };
    return new Date(dateString).toLocaleDateString("ar-EG", options);
  };

  return {
    columns: [
      { Header: "صاحب التسجيل", accessor: "user", width: "30%", align: "left" },
      { Header: "اختصاص التسجيل", accessor: "promotion", align: "left" },
      { Header: "التكلفة المدفوعة", accessor: "price", align: "left" },
      { Header: "الحالة", accessor: "status", align: "center" },
      { Header: "التاريخ", accessor: "date", align: "center" },
      { Header: "القرار", accessor: "action", align: "center" },
    ],

    rows: requests.map((req) => ({
      onClick:
        req.proofs && req.proofs.length > 0 ? () => handleOpenModal(req.proofs[0]) : undefined,
      user: <User userId={req._id} userName={req.userName} />,
      promotion: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          {req.promotion}
        </MDTypography>
      ),
      price: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          {req.price} $
        </MDTypography>
      ),
      status: (
        <MDBox ml={-1}>
          <MDBadge
            badgeContent={req.accepted ? "مقبول" : req.reviewed ? "تمت المراجعة" : "قيد الانتظار"}
            color={req.accepted ? "success" : req.reviewed ? "info" : "warning"}
            variant="gradient"
            size="sm"
          />
        </MDBox>
      ),
      date: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          {formatDate(req.start)}
        </MDTypography>
      ),
      action: (
        <MDBox>
          {req.reviewed ? (
            req.accepted ? (
              <CheckCircleIcon color="success" />
            ) : (
              <CancelIcon color="error" />
            )
          ) : (
            <MDBox display="flex" justifyContent="center" gap={1}>
              <MDButton
                variant="gradient"
                color="success"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  updateRequestStatus(req._id, "accepted");
                }}
              >
                قبول
              </MDButton>
              <MDButton
                variant="gradient"
                color="error"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  updateRequestStatus(req._id, "rejected");
                }}
              >
                رفض
              </MDButton>
            </MDBox>
          )}
        </MDBox>
      ),
    })),
    loading,
    requests,

    modal: (
      <>
        <Modal
          open={openModal}
          onClose={handleCloseModal}
          aria-labelledby="proof-image-modal"
          aria-describedby="modal-to-show-proof-image"
        >
          <Box sx={modalStyle}>
            <IconButton
              aria-label="إغلاق"
              onClick={handleCloseModal}
              sx={{
                position: "absolute",
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
            <img
              src={selectedImage}
              alt="إثبات الدفع"
              style={{ width: "100%", height: "auto", display: "block" }}
            />
          </Box>
        </Modal>
        <MDSnackbar
          color={snackbar.color}
          icon={snackbar.color === "success" ? "check" : "warning"}
          title={snackbar.color === "success" ? "نجاح" : "خطأ"}
          content={snackbar.content}
          open={snackbar.open}
          onClose={closeSnackbar}
          close={closeSnackbar}
          bgWhite
        />
      </>
    ),
  };
}

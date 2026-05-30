import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import storeModule from "store/index";
import PropTypes from "prop-types";

import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import CircularProgress from "@mui/material/CircularProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDSnackbar from "components/MDSnackbar";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

function NotificationItem({ icon, title, message, date }) {
  return (
    <ListItem
      sx={{
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
        "&:last-child": {
          borderBottom: "none",
        },
      }}
    >
      <ListItemIcon>
        <MDBox
          display="grid"
          placeItems="center"
          bgColor="info"
          color="white"
          width="3rem"
          height="3rem"
          borderRadius="50%"
          shadow="md"
        >
          <Icon>{icon}</Icon>
        </MDBox>
      </ListItemIcon>
      <ListItemText
        primary={
          <MDTypography variant="button" fontWeight="medium">
            {title}
          </MDTypography>
        }
        secondary={
          <>
            <MDTypography variant="caption" color="text" display="block">
              {message}
            </MDTypography>
            <MDTypography variant="caption" color="secondary">
              {date}
            </MDTypography>
          </>
        }
      />
    </ListItem>
  );
}

NotificationItem.propTypes = {
  icon: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  date: PropTypes.string.isRequired,
};

function MyNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    color: "error",
    title: "خطأ",
    content: "",
  });

  const store = storeModule.store;
  const navigate = useNavigate();

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/authentication/sign-in");
          return;
        }

        const response = await axios.get(`${store.API_URL}/my-notifications`, {
          headers: { "x-jwt": token },
        });
        setNotifications(response.data);
      } catch (error) {
        console.error("فشل في جلب الإشعارات:", error);
        setSnackbar({ open: true, content: "حدث خطأ أثناء جلب الإشعارات." });
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [store.API_URL, navigate]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getIconForType = (type) => {
    switch (type) {
      case "new_request":
        return "person_add";
      case "request_accepted":
        return "check_circle";
      case "request_rejected":
        return "cancel";
      default:
        return "notifications";
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Card>
          <MDBox p={2}>
            <MDTypography variant="h5">إشعاراتي</MDTypography>
          </MDBox>
          <MDBox>
            {loading ? (
              <MDBox p={10} display="flex" justifyContent="center">
                <CircularProgress color="info" />
              </MDBox>
            ) : notifications.length > 0 ? (
              <List sx={{ p: 0 }}>
                {notifications.map((notif) => (
                  <NotificationItem
                    key={notif._id}
                    icon={getIconForType(notif.type)}
                    title={notif.title}
                    message={notif.message}
                    date={formatDate(notif.createdAt)}
                  />
                ))}
              </List>
            ) : (
              <MDBox p={3} textAlign="center">
                <MDTypography variant="h6" color="text" fontWeight="regular">
                  لا توجد إشعارات لعرضها حاليًا.
                </MDTypography>
              </MDBox>
            )}
          </MDBox>
        </Card>
      </MDBox>
      <Footer />
      <MDSnackbar
        color={snackbar.color}
        icon="warning"
        title={snackbar.title}
        content={snackbar.content}
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </DashboardLayout>
  );
}

export default MyNotifications;

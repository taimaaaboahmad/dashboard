/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

import { useState, useEffect } from "react";
import axios from "axios";
import storeModule from "store/index";

import Grid from "@mui/material/Grid";
import CircularProgress from "@mui/material/CircularProgress";

import MDBox from "components/MDBox";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import MasterCard from "examples/Cards/MasterCard";
import DefaultInfoCard from "examples/Cards/InfoCards/DefaultInfoCard";

import PaymentMethod from "layouts/billing/components/PaymentMethod";
import BillingInformation from "layouts/billing/components/BillingInformation";

function Billing() {
  const [subscriptionInfo, setSubscriptionInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const store = storeModule.store;

  useEffect(() => {
    const fetchSubscriptionInfo = async () => {
      try {
        const token = localStorage.getItem("token");
        const clientId = localStorage.getItem("client_id");
        const clientSecret = localStorage.getItem("client_secret");
        if (!token || !clientId || !clientSecret) {
          console.error(
            "لم يتم العثور على البيانات المطلوبة (token, client_id, client_secret) في التخزين المحلي."
          );
          setLoading(false);
          return;
        }

        const response = await axios.put(
          `${store.API_URL}/Admin/updateInfo`,
          {
            client_id: clientId,
            client_secret: clientSecret,
          },
          {
            headers: {
              "x-jwt": token,
            },
          }
        );

        setSubscriptionInfo(response.data);
      } catch (error) {
        console.error("فشل في جلب معلومات الاشتراك:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptionInfo();
  }, []);

  useEffect(() => {
    if (subscriptionInfo) {
      localStorage.setItem("client_id", subscriptionInfo.client_id);
      localStorage.setItem("client_secret", subscriptionInfo.client_secret);
    }
  }, [subscriptionInfo]);

  return (
    <DashboardLayout>
      <DashboardNavbar absolute isMini />
      <MDBox mt={8}>
        <MDBox mb={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={12}>
              <Grid container spacing={3}>
                <Grid item xs={12} xl={4.5}>
                  <MasterCard number={4562112245947852} holder="taimaa abo-ahmad" expires="11/25" />
                </Grid>
                {loading ? (
                  <Grid
                    item
                    xs={12}
                    md={12}
                    xl={7.5}
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                  >
                    <CircularProgress color="info" />
                  </Grid>
                ) : subscriptionInfo ? (
                  <>
                    <Grid item xs={12} md={4} xl={2.5}>
                      <DefaultInfoCard
                        icon="science"
                        title="مختبر التحاليل"
                        description="سعر الاشتراك"
                        value={`$${subscriptionInfo.Analysis_laboratory_Subscription}`}
                      />
                    </Grid>
                    <Grid item xs={12} md={4} xl={2.5}>
                      <DefaultInfoCard
                        icon="medication"
                        title="الطبيب"
                        description="سعر الاشتراك"
                        value={`$${subscriptionInfo.Doctor_Subscription}`}
                      />
                    </Grid>
                    <Grid item xs={12} md={4} xl={2.5}>
                      <DefaultInfoCard
                        icon="biotech"
                        title="مختبر الأشعة"
                        description="سعر الاشتراك"
                        value={`$${subscriptionInfo.RadiologyLab_Subscription}`}
                      />
                    </Grid>
                  </>
                ) : (
                  <Grid item xs={12} md={12} xl={7.5}>
                    <DefaultInfoCard
                      icon="error"
                      title="خطأ"
                      description="تعذر تحميل بيانات الاشتراك."
                      value="-"
                    />
                  </Grid>
                )}

                <Grid item xs={12}>
                  <PaymentMethod />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </MDBox>
        <MDBox mb={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={12}>
              <BillingInformation />
            </Grid>
          </Grid>
        </MDBox>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Billing;

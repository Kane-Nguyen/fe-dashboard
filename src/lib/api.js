import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // backend URL
});

export const getMetrics = async (start, end, comparePrev) => {
  console.log("start");
  console.log(start, end, comparePrev);
  const res = await api.get("/metrics", {
    params: { start, end, comparePrev },
  });
  return res.data;
};

export const getMetricsCompare = async (start, end) => {
  const res = await api.get("/metrics/compare", {
    params: { start, end },
  });
  return res.data; // { currentWeek: [], previousWeek: [] }
};

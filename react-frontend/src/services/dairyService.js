import api from "./api";

const data = (promise) => promise.then((res) => res.data);

// ---------- Auth ----------
export const loginUser = (body) => data(api.post("/auth/login", body));
export const registerUser = (body) => data(api.post("/auth/register", body));

// ---------- Profile ----------
export const getProfile = () => data(api.get("/user/profile"));
export const updateProfile = (body) => data(api.put("/user/profile", body));
export const changePassword = (body) => data(api.put("/user/change-password", body));

// ---------- Dashboard ----------
export const getDashboard = () => data(api.get("/dashboard"));

// ---------- Customers ----------
export const getCustomers = () => data(api.get("/customers"));
export const getCustomerById = (id) => data(api.get(`/customers/${id}`));
export const getCustomerDetails = (id) => data(api.get(`/customers/${id}/details`));
export const addCustomer = (body) => data(api.post("/customers", body));
export const updateCustomer = (id, body) => data(api.put(`/customers/${id}`, body));
export const deleteCustomer = (id) => data(api.delete(`/customers/${id}`));

// ---------- Milk ----------
export const addMilk = (body) => data(api.post("/milk", body));
export const getMilkHistory = (customerId) => data(api.get(`/milk/customer/${customerId}`));
export const updateMilk = (id, body) => data(api.put(`/milk/${id}`, body));
export const deleteMilk = (id) => data(api.delete(`/milk/${id}`));

// ---------- Payments ----------
export const addPayment = (body) => data(api.post("/payment", body));
export const getPaymentHistory = (customerId) => data(api.get(`/payment/customer/${customerId}`));
export const updatePayment = (id, body) => data(api.put(`/payment/${id}`, body));
export const deletePayment = (id) => data(api.delete(`/payment/${id}`));

// ---------- Statement ----------
export const getStatement = (customerId) => data(api.get(`/statement/customer/${customerId}`));

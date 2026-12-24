import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyLearning from "./pages/MyLearning";
import NotFound from "./pages/NotFound";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import PaymentResult from "./pages/PaymentResult";
import Player from "./pages/Player";
import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Students from "./pages/admin/Students";
import Orders from "./pages/admin/Orders";
import OrderHistory from "./pages/OrderHistory";
import AdminCourses from "./pages/admin/Courses";
import CourseForm from "./pages/admin/CourseForm";
import CourseContent from "./pages/admin/CourseContent";

const App = () => (
  <Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/courses/:id" element={<CourseDetail />} /> 

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/my-learning" element={<MyLearning />} />
        <Route path="/payment/success" element={<PaymentResult success />} />
        <Route path="/payment/failed" element={<PaymentResult success={false} />} />
        <Route path="/learn/:courseId" element={<Player />} />
        <Route path="/orders" element={<OrderHistory />} />
      </Route>

      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route element={<AdminLayout />}>
           <Route path="/admin" element={<Dashboard />} />
           <Route path="/admin/students" element={<Students />} />
           <Route path="/admin/orders" element={<Orders />} />
           <Route path="/admin/courses" element={<AdminCourses />} />
           <Route path="/admin/courses/new" element={<CourseForm />} />
           <Route path="/admin/courses/:id/edit" element={<CourseForm />} />
           <Route path="/admin/courses/:id/content" element={<CourseContent />} />
        </Route>
     </Route>

      <Route path="*" element={<NotFound />} />
    </Route>

    
  </Routes>
);

export default App;
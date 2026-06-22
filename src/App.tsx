import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { QuizProvider } from './context/QuizContext';
import { AdminLayout } from './layouts/AdminLayout';
import { UserLayout } from './layouts/UserLayout';
import AdminDashboard from './pages/admin/Dashboard';
import QuizManager from './pages/admin/QuizManager';
import QuizEditor from './pages/admin/QuizEditor';
import Settings from './pages/admin/Settings';
import UsersManager from './pages/admin/UsersManager';
import UserDashboard from './pages/user/Dashboard';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/user/Profile';
import QuizPlayer from './pages/user/QuizPlayer';
import PracticeQuiz from './pages/user/PracticeQuiz';
import QuizList from './pages/user/QuizList';
import UserSettings from './pages/user/Settings';
import Contact from './pages/support/Contact';
import Report from './pages/support/Report';
import PrivacyPolicy from './pages/support/PrivacyPolicy';
import TermsOfService from './pages/support/TermsOfService';
import MDCAT from './pages/MDCAT';
import ECAT from './pages/ECAT';
import AddMcq from './pages/admin/AddMcq';
import DemoMCQs from './pages/DemoMCQs';
import LATE from './pages/LATE';
import SubjectDetails from './pages/SubjectDetails';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import ChatAssistant from './components/common/ChatAssistant';

import TeachersManager from './pages/admin/TeachersManager';
import IELTSManager from './pages/admin/IELTSManager';
import AdminTeacherResults from './pages/admin/AdminTeacherResults';
import AnnouncementsManager from './pages/admin/AnnouncementsManager';
import TeacherLogin from './pages/teacher/TeacherLogin';
import TeacherLayout from './layouts/TeacherLayout';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TestManager from './pages/teacher/TestManager';
import ResultManager from './pages/teacher/ResultManager';
import StudentManager from './pages/teacher/StudentManager';
import TeacherQuizResults from './pages/teacher/TeacherQuizResults';
import TeacherQuizPage from './pages/admin/TeacherQuizPage';
import FeedbackManager from './pages/admin/FeedbackManager';
import AdminSubjectMcqs from './pages/admin/AdminSubjectMcqs';
import SubmitMcqs from './pages/user/SubmitMcqs';
import MySubmissions from './pages/user/MySubmissions';
import SubmissionReview from './pages/admin/SubmissionReview';

// Course imports
import CoursesManager from './pages/admin/CoursesManager';
import CourseEditor from './pages/admin/CourseEditor';
import CourseEnrollments from './pages/admin/CourseEnrollments';
import CourseBrowse from './pages/user/CourseBrowse';
import CourseDetail from './pages/user/CourseDetail';
import MyCourses from './pages/user/MyCourses';
import CourseViewer from './pages/user/CourseViewer';
import PaymentCheckout from './pages/user/PaymentCheckout';
import PaymentSuccess from './pages/user/PaymentSuccess';
import JoinClass from './pages/user/JoinClass';
import Announcements from './pages/user/Announcements';
import IELTSPractice from './pages/user/IELTSPractice';
import Feedback from './pages/public/Feedback';
import About from './pages/public/About';

import { CartProvider } from './context/CartContext';
import BookStore from './pages/store/BookStore';
import BookDetails from './pages/store/BookDetails';
import Cart from './pages/store/Cart';
import Checkout from './pages/store/Checkout';
import AdminBooks from './pages/admin/AdminBooks';
import AdminBookCategories from './pages/admin/AdminBookCategories';
import AdminOrders from './pages/admin/AdminOrders';

function App() {
  return (
    <AuthProvider>
      <QuizProvider>
        <CartProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/admin-login" element={<Login isAdminLogin={true} />} />
              <Route path="/register" element={<Register />} />
              <Route path="/teacher/login" element={<TeacherLogin />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/courses" element={<Navigate to="/user/courses/browse" replace />} />

              {/* Store Routes */}
              <Route path="/store" element={<UserLayout />}>
                <Route index element={<BookStore />} />
                <Route path="book/:id" element={<BookDetails />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<Checkout />} />
              </Route>

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="quizzes" element={<QuizManager />} />
                <Route path="quizzes/new" element={<QuizEditor />} />
                <Route path="quizzes/edit/:id" element={<QuizEditor />} />
                <Route path="users" element={<UsersManager />} />
                <Route path="teachers" element={<TeachersManager />} />
                <Route path="subject-mcqs" element={<AdminSubjectMcqs />} />
                <Route path="submissions" element={<SubmissionReview />} />
                <Route path="quizzes/add" element={<AddMcq />} />
                <Route path="ielts" element={<IELTSManager />} />
                <Route path="settings" element={<Settings />} />
                <Route path="teacher-results" element={<AdminTeacherResults />} />
                <Route path="teacher-quiz" element={<TeacherQuizPage />} />
                <Route path="announcements" element={<AnnouncementsManager />} />
                <Route path="feedback" element={<FeedbackManager />} />

                {/* Book Store Admin */}
                <Route path="books" element={<AdminBooks />} />
                <Route path="categories" element={<AdminBookCategories />} />
                <Route path="orders" element={<AdminOrders />} />

                {/* Course Management Routes */}
                <Route path="courses" element={<CoursesManager />} />
                <Route path="courses/new" element={<CourseEditor />} />
                <Route path="courses/edit/:id" element={<CourseEditor />} />
                <Route path="courses/:id/enrollments" element={<CourseEnrollments />} />
              </Route>

              {/* Teacher Routes */}
              <Route path="/teacher" element={<TeacherLayout />}>
                <Route index element={<Navigate to="/teacher/dashboard" replace />} />
                <Route path="dashboard" element={<TeacherDashboard />} />
                <Route path="students" element={<StudentManager />} />
                <Route path="tests" element={<TestManager />} />
                <Route path="tests" element={<TestManager />} />
                <Route path="results" element={<ResultManager />} />
                <Route path="quiz-results" element={<TeacherQuizResults />} />
              </Route>

              {/* User Routes (Public/Guest Access) */}
              <Route path="/user" element={<UserLayout />}>
                <Route index element={<Navigate to="/user/dashboard" replace />} />
                <Route path="dashboard" element={<UserDashboard />} />
                <Route path="quiz/practice" element={<QuizPlayer />} />
                <Route path="practice" element={<PracticeQuiz />} />
                <Route path="quizzes" element={<QuizList />} />
                <Route path="support/contact" element={<Contact />} />
                <Route path="support/report" element={<Report />} />
                <Route path="support/privacy" element={<PrivacyPolicy />} />
                <Route path="join-class" element={<JoinClass />} />
                <Route path="class-quiz" element={<TeacherQuizPage />} />
                <Route path="ielts" element={<IELTSPractice />} />
                <Route path="announcements" element={<Announcements />} />

                {/* Course Routes */}
                <Route path="courses/browse" element={<CourseBrowse />} />
                <Route path="courses/:id" element={<CourseDetail />} />

                {/* Protected Course Routes */}
                <Route path="courses/my-courses" element={
                  <ProtectedRoute allowedRoles={['user', 'admin']}>
                    <MyCourses />
                  </ProtectedRoute>
                } />
                <Route path="courses/:id/learn" element={
                  <ProtectedRoute allowedRoles={['user', 'admin']}>
                    <CourseViewer />
                  </ProtectedRoute>
                } />
                <Route path="courses/:id/checkout" element={
                  <ProtectedRoute allowedRoles={['user', 'admin']}>
                    <PaymentCheckout />
                  </ProtectedRoute>
                } />
                <Route path="courses/payment/success" element={
                  <ProtectedRoute allowedRoles={['user', 'admin']}>
                    <PaymentSuccess />
                  </ProtectedRoute>
                } />

                {/* Protected User Routes */}
                <Route path="profile" element={
                  <ProtectedRoute allowedRoles={['user', 'admin']}>
                    <Profile />
                  </ProtectedRoute>
                } />
                <Route path="settings" element={
                  <ProtectedRoute allowedRoles={['user', 'admin']}>
                    <UserSettings />
                  </ProtectedRoute>
                } />
                <Route path="quiz/start/:id" element={
                  <ProtectedRoute allowedRoles={['user', 'admin']}>
                    <QuizPlayer />
                  </ProtectedRoute>
                } />
              </Route>

              {/* MDCAT and ECAT Routes (Public) */}
              <Route element={<UserLayout />}>
                <Route path="/mdcat" element={<MDCAT />} />
                <Route path="/ecat" element={<ECAT />} />
                <Route path="/late" element={<LATE />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/subject/:id" element={<SubjectDetails />} />
                <Route path="/subject/quiz/:subjectName" element={<QuizPlayer />} />
                <Route path="/submit-mcqs" element={<SubmitMcqs />} />
                <Route path="/user/my-submissions" element={<MySubmissions />} />
                <Route path="/demo-mcqs" element={<DemoMCQs />} />
              </Route>

              {/* Default Redirect */}
              <Route path="/" element={<Navigate to="/user/dashboard" replace />} />
            </Routes>
            <ChatAssistant />
          </Router>
        </CartProvider>
      </QuizProvider>
    </AuthProvider>
  );
}

export default App;

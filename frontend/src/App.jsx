import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Admissions from './pages/Admissions.jsx'
import Departments from './pages/Departments.jsx'
import Courses from './pages/Courses.jsx'
import Faculty from './pages/Faculty.jsx'
import Placements from './pages/Placements.jsx'
import TrainingAndPlacement from './pages/TrainingAndPlacement.jsx'
import Gallery from './pages/Gallery.jsx'
import Events from './pages/Events.jsx'
import News from './pages/News.jsx'
import Notices from './pages/Notices.jsx'
import ExaminationCell from './pages/ExaminationCell.jsx'
import AcademicCalendar from './pages/AcademicCalendar.jsx'
import Library from './pages/Library.jsx'
import Hostel from './pages/Hostel.jsx'
import Transport from './pages/Transport.jsx'
import Research from './pages/Research.jsx'
import IQAC from './pages/IQAC.jsx'
import NAAC from './pages/NAAC.jsx'
import NBA from './pages/NBA.jsx'
import Contact from './pages/Contact.jsx'
import Downloads from './pages/Downloads.jsx'
import StudentServices from './pages/StudentServices.jsx'
import NotFound from './pages/NotFound.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/admissions" element={<Admissions />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/faculty" element={<Faculty />} />
        <Route path="/placements" element={<Placements />} />
        <Route path="/training-and-placement" element={<TrainingAndPlacement />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/events" element={<Events />} />
        <Route path="/news" element={<News />} />
        <Route path="/notices" element={<Notices />} />
        <Route path="/examination-cell" element={<ExaminationCell />} />
        <Route path="/academic-calendar" element={<AcademicCalendar />} />
        <Route path="/library" element={<Library />} />
        <Route path="/hostel" element={<Hostel />} />
        <Route path="/transport" element={<Transport />} />
        <Route path="/research" element={<Research />} />
        <Route path="/iqac" element={<IQAC />} />
        <Route path="/naac" element={<NAAC />} />
        <Route path="/nba" element={<NBA />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/downloads" element={<Downloads />} />
        <Route path="/student-services" element={<StudentServices />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
  )
}

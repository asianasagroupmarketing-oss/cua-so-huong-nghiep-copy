import Home from './pages/Home';
import Register from './pages/Register';
import Tournaments from './pages/Tournaments';
import Tournament from './pages/Tournament';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Leaderboard from './pages/Leaderboard';
import AdminTournamentDetails from './pages/AdminTournamentDetails';
import AdminLogin from './pages/AdminLogin';
import LiveStreams from './pages/LiveStreams';
import AdminPanel from './pages/AdminPanel';
import StudentPortal from './pages/StudentPortal';
import ParentPortal from './pages/ParentPortal';
import TeacherPortal from './pages/TeacherPortal';
import AIAdvisor from './pages/AIAdvisor';
import About from './pages/About';
import SystemAnalytics from './pages/SystemAnalytics';
import ParentTeacherCollaboration from './pages/ParentTeacherCollaboration';
import TakeTest from './pages/TakeTest';
import ViewResult from './pages/ViewResult';
import SubjectCombinations from './pages/SubjectCombinations';
import TestDetail from './pages/TestDetail';
import CareersExplore from './pages/CareersExplore';
import UniversitiesExplore from './pages/UniversitiesExplore';
import UserProfile from './pages/UserProfile';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Register": Register,
    "Tournaments": Tournaments,
    "Tournament": Tournament,
    "Profile": Profile,
    "Admin": Admin,
    "Leaderboard": Leaderboard,
    "AdminTournamentDetails": AdminTournamentDetails,
    "AdminLogin": AdminLogin,
    "LiveStreams": LiveStreams,
    "AdminPanel": AdminPanel,
    "StudentPortal": StudentPortal,
    "ParentPortal": ParentPortal,
    "TeacherPortal": TeacherPortal,
    "AIAdvisor": AIAdvisor,
    "About": About,
    "SystemAnalytics": SystemAnalytics,
    "ParentTeacherCollaboration": ParentTeacherCollaboration,
    "TakeTest": TakeTest,
    "ViewResult": ViewResult,
    "SubjectCombinations": SubjectCombinations,
    "TestDetail": TestDetail,
    "CareersExplore": CareersExplore,
    "UniversitiesExplore": UniversitiesExplore,
    "UserProfile": UserProfile,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};
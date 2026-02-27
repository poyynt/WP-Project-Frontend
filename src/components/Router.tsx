import React from "react";
import {BrowserRouter, Navigate, Route, Routes, useNavigate, useParams} from "react-router";
import {useAuth} from "../authContext";
import Login from "./Login";
import Stub from "./Stub";
import Register from "./Register";
import Home from "./Home";
import MostWanted from "./MostWanted";
import CasesView from "./CasesView";
import Layout from "./Layout";
import DetectiveBoard from "./DetectiveBoard";
import DetectiveBoardPicker from "./DetectiveBoardPicker";
import AdminPanelUsersView from "./AdminPanelUsersView";
import NewCase from "./NewCase";

const PrivateRoute = ({children}: { children: any }) => {
    const authState = useAuth();
    if (!authState.token) {
        return <Navigate to="/login"/>;
    }
    return children;
};

const DetectiveBoardWrapper = () => {
    const { caseId } = useParams<{ caseId: string }>();
    if (!caseId) return <DetectiveBoardPicker />;
    return <DetectiveBoard caseId={Number(caseId)} />;
};

const PageNotFound = () => {
    const navigate = useNavigate();
    return (
        <>
            <h1>صفحه پیدا نشد.</h1>
            <button
                onClick={() => {
                    navigate("/");
                }}
            >برو به صفحه اصلی</button>
        </>
    )
}

const Router = () => (
    <BrowserRouter>
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/" element={
                <PrivateRoute>
                    <Layout />
                </PrivateRoute>
            }>
                <Route index element={<Home />} />
                <Route path="/most_wanted" element={<MostWanted />} />
                <Route path="/cases" element={<CasesView />} />
                <Route path="/cases/new" element={<NewCase />} />
                <Route path="/workflows" element={<CasesView showWorkflow={true} />} />
                <Route path="/reporting" element={<CasesView detailed={true} />} />
                <Route path="/board/:caseId" element={<DetectiveBoardWrapper />} />
                <Route path="/board" element={<DetectiveBoardWrapper />} />
                <Route path="/stub" element={<Stub />} />
                <Route path="/admin" element={<AdminPanelUsersView />} />
            </Route>

            <Route path="*" element={<PageNotFound />} />
        </Routes>
    </BrowserRouter>
);

export default Router;
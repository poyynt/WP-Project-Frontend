import React from "react";
import {BrowserRouter, Navigate, Route, Routes, useParams} from "react-router-dom";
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
                <Route path="/board/:caseId" element={<DetectiveBoardWrapper />} />
                <Route path="/board" element={<DetectiveBoardWrapper />} />
                <Route path="/stub" element={<Stub />} />
                <Route path="/admin" element={<AdminPanelUsersView />} />
            </Route>

            <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
    </BrowserRouter>
);

export default Router;
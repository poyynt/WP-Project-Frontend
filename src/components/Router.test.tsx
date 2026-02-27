import React from "react";
import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import RouterComponent from "./Router";
import {useAuth} from "../authContext";
import '@testing-library/jest-dom';
import client from "../utils/apiClient";

jest.mock("../authContext", () => ({
    useAuth: jest.fn()
}));
jest.mock("../utils/apiClient", () => ({
    __esModule: true,
    default: jest.fn(),
}));

describe("Router Component", () => {

    beforeEach(() => {
        jest.resetAllMocks();
    });

    it("renders login page when unauthenticated", () => {
        (useAuth as jest.Mock).mockReturnValue({
            token: null, login: () => {
            }, logout: () => {
            }
        });
        (client as jest.MockedFn<typeof client>).mockResolvedValue([]);

        render(
            <RouterComponent/>
        );

        // Check if the Login page is rendered
        expect(screen.getByText("حساب کاربری ندارید؟ ثبت نام")).toBeInTheDocument();
    });

    it("renders home page when authenticated", () => {
        (useAuth as jest.Mock).mockReturnValue({
            token: "fake-token", login: () => {
            }, logout: () => {
            }
        });
        (client as jest.MockedFn<typeof client>).mockResolvedValue(new Promise(() => {
        }));

        window.history.pushState({}, "Test page", "/");

        render(
            <RouterComponent/>
        );

        // Check if the Home page is rendered
        expect(screen.getByText("خروج")).toBeInTheDocument();
    });

    it("redirects to login if unauthenticated and accessing a private route", async () => {
        (useAuth as jest.Mock).mockReturnValue({
            token: null, login: () => {
            }, logout: () => {
            }
        });

        render(
            <RouterComponent/>
        );

        window.history.pushState({}, "Test page", "/cases/new");

        expect(screen.getByText("حساب کاربری ندارید؟ ثبت نام")).toBeInTheDocument();
    });

    it("renders 404 page for unknown routes", async () => {
        (useAuth as jest.Mock).mockReturnValue({
            token: "fake-token", login: () => {
            }, logout: () => {
            }
        });
        (client as jest.MockedFn<typeof client>).mockResolvedValue(new Promise(() => {
        }));

        window.history.pushState({}, "Test page", "/lkjhgf");

        render(
            <RouterComponent/>
        );

        expect(screen.getByText("صفحه پیدا نشد.")).toBeInTheDocument();
    });

    it("navigates to home page on 'go to home' button click in 404 page", async () => {
        (useAuth as jest.Mock).mockReturnValue({
            token: "fake-token", login: () => {
            }, logout: () => {
            }
        });
        (client as jest.MockedFn<typeof client>).mockResolvedValue(new Promise(() => {
        }));

        window.history.pushState({}, "Test page", "/non-existent-route");

        render(
            <RouterComponent/>
        );


        fireEvent.click(screen.getByText("برو به صفحه اصلی"));

        expect(screen.getByText("خروج")).toBeInTheDocument();
    });
});
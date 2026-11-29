import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";
jest.mock("@react-oauth/google", () => ({ GoogleLogin: () => <button>Google sign in</button> }));

beforeEach(() => {
  localStorage.clear();
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});

test("opens the account creation form and lets users switch to admin sign in", () => {
  render(<App />);

  expect(screen.getByRole("heading", { level: 1, name: /build skills/i })).toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: /how it works/i })[0]).toHaveAttribute("href", "#features");
  fireEvent.click(screen.getByRole("button", { name: /signup/i }));

  const dialog = screen.getByRole("dialog", { name: /create your account/i });
  expect(within(dialog).getByLabelText(/email address/i)).toBeRequired();
  fireEvent.click(within(dialog).getByRole("button", { name: "Admin" }));
  expect(dialog).toHaveAccessibleName("Admin sign in");
  expect(within(dialog).getByLabelText(/username/i)).toBeRequired();
  fireEvent.click(within(dialog).getByRole("button", { name: /close sign-in/i }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("opens interview setup and quick practice from the signed-in workspace", () => {
  localStorage.setItem("token", "test-token");
  localStorage.setItem("role", "student");
  localStorage.setItem("name", "Sanjay");
  render(<App />);

  expect(screen.getByRole("heading", { name: "Welcome back, Sanjay." })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /set up interview/i }));
  expect(screen.getByLabelText(/your name/i)).toHaveValue("Sanjay");

  const navigation = screen.getByRole("navigation", { name: /workspace navigation/i });
  const quickPractice = within(navigation).getByRole("button", { name: "Quick Practice" });
  fireEvent.click(quickPractice);
  expect(quickPractice).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("heading", { level: 1, name: "Quick Practice" })).toBeInTheDocument();
  expect(within(navigation).queryByRole("button", { name: "Admin" })).not.toBeInTheDocument();
});

test("keeps admin question and user tools available", () => {
  localStorage.setItem("token", "test-token"); localStorage.setItem("role", "admin");
  render(<App />);
  fireEvent.click(within(screen.getByRole("navigation", { name: /workspace navigation/i })).getByRole("button", { name: "Admin" }));
  expect(screen.getByRole("button", { name: "Add question" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Load users" })).toBeInTheDocument();
});

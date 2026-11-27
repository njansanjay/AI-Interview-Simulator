import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});

test("opens the account creation form and lets users switch to admin sign in", () => {
  render(<App />);

  expect(screen.getByRole("heading", { level: 1, name: /get ready for your next interview/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /explore features/i })).toHaveAttribute("href", "#features");
  fireEvent.click(screen.getByRole("button", { name: /start practicing/i }));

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

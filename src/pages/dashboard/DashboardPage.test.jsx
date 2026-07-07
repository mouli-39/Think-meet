import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import DashboardPage from "./DashboardPage"

describe("DashboardPage", () => {
  it("renders the page heading", () => {
    render(
      <MemoryRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <DashboardPage />
      </MemoryRouter>
    )
    expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument()
  })
})


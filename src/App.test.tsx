import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'

function wrapper(initialRoute = '/') {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialRoute]} initialIndex={0}>
        {children}
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('App', () => {
  it('renders Login page at /login with SUMX CORE and send code', () => {
    render(<App />, { wrapper: wrapper('/login') })
    expect(screen.getByText(/SUMX CORE/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send code to email/i })).toBeInTheDocument()
  })

  it('renders login form when at /login', () => {
    render(<App />, { wrapper: wrapper('/login') })
    expect(screen.getByText(/Sign in with a one-time code/)).toBeInTheDocument()
    expect(screen.getByText(/sammyview80@gmail.com/)).toBeInTheDocument()
  })

  it('shows checking auth when at / and not logged in', () => {
    render(<App />, { wrapper: wrapper('/') })
    expect(screen.getByText(/Checking authentication/)).toBeInTheDocument()
  })
})

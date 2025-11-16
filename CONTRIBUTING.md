# Contributing to cdn.duyet.net

First off, thanks for taking the time to contribute! ❤️

## Code of Conduct

This project and everyone participating in it is governed by our commitment to fostering an open and welcoming environment. Please be respectful and constructive.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** (code snippets, screenshots, etc.)
- **Describe the behavior you observed** and what you expected
- **Include browser/OS information**

### Suggesting Enhancements

Enhancement suggestions are welcome! Please provide:

- **Clear and descriptive title**
- **Detailed description of the proposed functionality**
- **Explain why this enhancement would be useful**
- **List any alternatives you've considered**

### Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Follow the coding style** (ESLint + Prettier)
3. **Add tests** if applicable
4. **Update documentation** if needed
5. **Ensure the test suite passes**
6. **Submit the pull request!**

## Development Setup

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Git

### Getting Started

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/cdn.duyet.net.git
cd cdn.duyet.net

# Add upstream remote
git remote add upstream https://github.com/duyet/cdn.duyet.net.git

# Install dependencies
npm install

# Start development server
npm run dev
```

### Development Workflow

```bash
# Create a new branch
git checkout -b feature/my-awesome-feature

# Make your changes...

# Run linter
npm run lint

# Run tests
npm test

# Format code
npm run format

# Build for production
npm run build

# Commit your changes
git add .
git commit -m "feat: add awesome feature"

# Push to your fork
git push origin feature/my-awesome-feature
```

## Coding Standards

### JavaScript/TypeScript

- Use **ES6+** features
- Follow **ESLint** rules (run `npm run lint`)
- Format with **Prettier** (run `npm run format`)
- Add **JSDoc** comments for public APIs
- Use **meaningful variable names**
- Keep functions **small and focused**

### Example

```javascript
/**
 * Calculates the sum of two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Sum of a and b
 */
function add(a, b) {
  if (typeof a !== 'number' || typeof b !== 'number') {
    throw new TypeError('Arguments must be numbers');
  }
  return a + b;
}
```

### Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes

**Examples:**
```
feat(lazyload): add support for responsive images

fix(smooth-scroll): respect prefers-reduced-motion

docs(readme): add usage examples for recent-posts widget

chore(deps): update dependencies to latest versions
```

## Testing

- Write **unit tests** for new features
- Ensure **all tests pass** before submitting PR
- Aim for **high test coverage**

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Documentation

- Update **README.md** for new features
- Add **JSDoc comments** for public APIs
- Update **CHANGELOG.md** following Keep a Changelog format
- Create **examples** for complex features

## Security

- **Never commit** sensitive information (API keys, credentials)
- **Report security vulnerabilities** privately via GitHub Security Advisories
- Follow **security best practices** (input validation, sanitization, etc.)

## Questions?

Feel free to open an issue with the `question` label or reach out via:

- GitHub: [@duyet](https://github.com/duyet)
- Website: [duyet.net](https://duyet.net)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing! 🎉

# Security Policy

## Supported Versions

We release patches for security vulnerabilities in the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 2.x.x   | :white_check_mark: |
| < 2.0   | :x:                |

## Reporting a Vulnerability

We take the security of cdn.duyet.net seriously. If you discover a security vulnerability, please follow these steps:

### 1. Do Not Publicly Disclose

Please **do not** open a public issue. Security vulnerabilities should be reported privately.

### 2. Report via GitHub Security Advisories

The preferred way to report vulnerabilities is through [GitHub Security Advisories](https://github.com/duyet/cdn.duyet.net/security/advisories/new):

1. Go to the Security tab
2. Click "Report a vulnerability"
3. Fill out the form with details

### 3. What to Include

Please include the following information:

- **Type of vulnerability** (XSS, CSRF, RCE, etc.)
- **Full path** of the source file(s) related to the vulnerability
- **Location** of the affected source code (tag/branch/commit or direct URL)
- **Step-by-step instructions** to reproduce the issue
- **Proof-of-concept or exploit code** (if possible)
- **Impact** of the vulnerability
- **Suggested fix** (if you have one)

### 4. What to Expect

- **Acknowledgment**: We will acknowledge your report within 48 hours
- **Updates**: We'll provide regular updates on our progress
- **Timeline**: We aim to resolve critical vulnerabilities within 7 days
- **Credit**: We'll credit you in the security advisory (unless you prefer to remain anonymous)

## Security Best Practices

When using cdn.duyet.net in your projects:

### Content Security Policy (CSP)

Add the following to your CSP header:

```
Content-Security-Policy: script-src 'self' https://cdn.duyet.net;
```

### Subresource Integrity (SRI)

Use SRI hashes to ensure file integrity:

```html
<script
  src="https://cdn.duyet.net/v2/js/smooth-scroll.min.js"
  integrity="sha384-YOUR-HASH-HERE"
  crossorigin="anonymous">
</script>
```

Generate SRI hashes:
```bash
curl https://cdn.duyet.net/v2/js/smooth-scroll.min.js | \
  openssl dgst -sha384 -binary | \
  openssl base64 -A
```

### HTTPS Only

Always use HTTPS URLs:
- ✅ `https://cdn.duyet.net/...`
- ❌ `http://cdn.duyet.net/...`

## Security Measures

We implement the following security measures:

### Infrastructure

- ✅ **HTTPS Only**: All resources served over HTTPS
- ✅ **Security Headers**: X-Content-Type-Options, X-Frame-Options, etc.
- ✅ **CORS**: Properly configured Cross-Origin Resource Sharing
- ✅ **Cache Control**: Immutable assets with long cache times

### Development

- ✅ **Automated Scanning**: Dependabot, npm audit, Snyk
- ✅ **Code Review**: All changes reviewed before merge
- ✅ **CI/CD**: Automated testing and security checks
- ✅ **Dependency Updates**: Regular updates to patch vulnerabilities

### Code Quality

- ✅ **Input Validation**: All user inputs validated and sanitized
- ✅ **Output Encoding**: Proper escaping to prevent XSS
- ✅ **Error Handling**: Graceful error handling without exposing internals
- ✅ **No Eval**: No use of `eval()` or similar dangerous functions

## Known Security Considerations

### Third-Party Libraries

Some libraries (Draft.js, React DnD, React Tags) are legacy versions maintained for backward compatibility. If you're starting a new project, consider using the latest versions from npm instead.

### Browser Compatibility

Some security features require modern browsers. Always test your implementation across target browsers.

## Security Updates

Subscribe to security updates:

- **Watch this repository** on GitHub
- **Enable Dependabot alerts** in your fork
- **Follow [@duyet](https://github.com/duyet)** for announcements

## Questions?

For general security questions (not vulnerability reports), you can:

- Open a discussion on GitHub
- Email: [See GitHub profile](https://github.com/duyet)

---

Thank you for helping keep cdn.duyet.net secure! 🔒

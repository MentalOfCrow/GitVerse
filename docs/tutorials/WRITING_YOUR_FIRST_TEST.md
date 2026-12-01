# Writing Your First Go Test in GitVerse

This tutorial is for your first change to GitVerse. You do not need to know Go already: a test is just a small Go program that checks one thing and fails loudly when that thing is wrong.

## 1. What a test is

Go's standard library includes a package called `testing`. You do not install it. A test file:

- lives next to the code it checks,
- is named `*_test.go` (for example `counters_test.go` beside `counters.go`),
- has functions named `TestSomething(t *testing.T)`.

GitVerse uses this convention throughout: `internal/counters/counters_test.go` tests `internal/counters/counters.go`, and `cmd/gendocs/site_test.go` tests the generated site pages.

## 2. Running tests

From the repository root:

```bash
# everything
go test ./...

# one package
go test ./cmd/gendocs

# one test by name (anchored so only that test runs)
go test -run '^TestSitePages_checkAndCallback$' ./cmd/gendocs

# show each test as it runs
go test -v ./...
```

`go test ./...` walks every package. The first run may take a little longer while Go builds dependencies; later runs are fast.

## 3. A real GitVerse test, line by line

Here is the actual test from `internal/counters/counters_test.go` that checks whether a merged-PR listing was complete:

```go
func TestMergedPRs_IsComplete(t *testing.T) {
	if !(MergedPRs{Total: 2, Refs: []string{"a", "b"}}).IsComplete() {
		t.Error("full listing reported incomplete")
	}
	if (MergedPRs{Total: 2241, Refs: make([]string, 1000)}).IsComplete() {
		t.Error("capped listing reported complete")
	}
}
```

What to notice:

- `t` is the test handle. Call `t.Error(...)` when a check fails; the test keeps going and reports all failures.
- The first check uses two references for a total of two: the listing is complete, so `IsComplete()` must return `true`. The `!` means "if it is NOT true, complain".
- The second check has a total of 2241 but only 1000 references (GitHub caps listings). It must report `false`.
- Use `t.Fatalf(...)` instead of `t.Errorf(...)` when continuing would be unsafe, for example after a helper returns an error. `TestSitePages_everyBadgeHasArt` in `cmd/gendocs/site_test.go` does exactly that after `sitePages()` fails.

## 4. Table-driven tests

When the same behaviour has several cases, write a table. This is the standard Go pattern; you can use `t.Run` to give each row a name in the output:

```go
func TestIsComplete_table(t *testing.T) {
	tests := []struct {
		name string
		in   MergedPRs
		want bool
	}{
		{"empty", MergedPRs{}, true},
		{"complete", MergedPRs{Total: 2, Refs: []string{"a", "b"}}, true},
		{"capped", MergedPRs{Total: 2241, Refs: make([]string, 1000)}, false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := tt.in.IsComplete(); got != tt.want {
				t.Errorf("IsComplete() = %v, want %v", got, tt.want)
			}
		})
	}
}
```

The older tests in `internal/counters` use plain `if` checks without `t.Run`; both styles are valid. Prefer the style used by the file you are editing.

## 5. Testing without the network

A good test does not need GitHub credentials or internet access. `TestPublic_mergedPRsTotal` in `internal/counters/counters_test.go` starts a tiny local HTTP server:

```go
func publicAgainst(t *testing.T, h http.HandlerFunc) *public {
	t.Helper()
	srv := httptest.NewServer(h)
	t.Cleanup(srv.Close)
	return &public{http: srv.Client(), base: srv.URL + "/"}
}
```

- `httptest.NewServer` serves a fake response from your test.
- `t.Cleanup(srv.Close)` shuts it down when the test ends.
- `t.Helper()` marks the function as a helper, so failures point at the calling line.

Use this pattern when you need to test code that talks to GitHub. Never put a real token in a test.

## 6. Checking generated HTML and metadata

Tests in `cmd/gendocs` read generated pages and assert on the rendered strings. For example, `TestSitePages_checkAndCallback` checks that the check page contains the sign-in link, the form id and the copy button, and that the callback page puts its referrer metadata before its stylesheet. A tiny piece of that pattern:

```go
check := string(pages["site/check/index.html"])
for _, want := range []string{`href="/auth/login" data-signin`, `id="check-form"`} {
	if !strings.Contains(check, want) {
		t.Errorf("check page lacks %s", want)
	}
}
```

When you change a page template, add or update one of these assertions so the next contributor cannot silently remove it.

## 7. Hands-on exercise

Add a test for `MergedPRs.IsComplete` in `internal/counters/counters_test.go`:

1. Open the file and copy the table-driven example from section 4.
2. Add one new row of your own, such as `{"one missing", MergedPRs{Total: 3, Refs: []string{"a", "b"}}, false}`.
3. Run `go test ./internal/counters`.
4. Change the expected value to something wrong and run it again to see the failure message. Put it back.
5. Run `go test ./...` before opening your PR.

## Checklist before you open a PR

- [ ] The test file is named `*_test.go` and sits beside the code it tests.
- [ ] Each test has a `Test...` name and checks one behaviour.
- [ ] The test passes with `go test ./...`.
- [ ] No token, credential or personal data is in the test.
- [ ] Your PR references the issue it fixes.

See [CONTRIBUTING.md](../../CONTRIBUTING.md) for setup and the wider contribution workflow.

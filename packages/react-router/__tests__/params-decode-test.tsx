import * as React from "react";
import * as TestRenderer from "react-test-renderer";
import {
  MemoryRouter,
  Routes,
  Route,
  matchRoutes,
  useParams,
} from "react-router";

describe("Decoding params", () => {
  it("works", () => {
    function Content() {
      return <p>The params are {JSON.stringify(useParams())}</p>;
    }

    let renderer: TestRenderer.ReactTestRenderer;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(
        <MemoryRouter initialEntries={["/content/%2F"]}>
          <Routes>
            <Route
              path="content/*"
              element={
                <Routes>
                  <Route path=":id" element={<Content />} />
                </Routes>
              }
            />
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(renderer.toJSON()).toMatchInlineSnapshot(`
      <p>
        The params are 
        {"*":"/","id":"/"}
      </p>
    `);
  });
});

describe("Decoding params that contain a literal %2F", () => {
  // "%252F" in the URL is the text "%2F", not an escaped "/"
  it("matchRoutes keeps the literal %2F", () => {
    let matches = matchRoutes(
      [{ path: "/branches/:branch" }],
      "/branches/fix%252Fmy-fix",
    );
    expect(matches?.[0].params).toEqual({ branch: "fix%2Fmy-fix" });
  });

  it("useParams keeps the literal %2F", () => {
    function Branch() {
      return <p>{useParams().branch}</p>;
    }

    let renderer: TestRenderer.ReactTestRenderer;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(
        <MemoryRouter initialEntries={["/branches/fix%252Fmy-fix"]}>
          <Routes>
            <Route path="branches/:branch" element={<Branch />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(renderer.toJSON()).toMatchInlineSnapshot(`
      <p>
        fix%2Fmy-fix
      </p>
    `);
  });
});

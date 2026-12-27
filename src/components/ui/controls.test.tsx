import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FormStatus } from "../form-status";
import { Badge } from "./badge";
import { Checkbox, ChoiceCard, ChoiceText, Radio, Switch } from "./choice";
import { Textarea } from "./input";
import { SearchInput } from "./search-input";
import { SegmentedControl } from "./segmented";

const html = (node: React.ReactNode) => renderToStaticMarkup(node);

/** The checked radio's value, whatever order React writes attributes in. */
const checkedValue = (out: string) =>
  out
    .match(/<input[^>]*>/g)
    ?.find((tag) => tag.includes('checked=""'))
    ?.match(/value="([^"]*)"/)?.[1];

describe("Badge", () => {
  it("is one pill shape with a tone, small by default", () => {
    const out = html(<Badge tone="accent">Chờ duyệt</Badge>);
    expect(out).toContain("rounded-full");
    expect(out).toContain("bg-accent-soft");
    expect(out).toContain("text-xs");
    expect(out).toContain("Chờ duyệt");
  });

  it("marks a status with a dot that screen readers skip", () => {
    const out = html(
      <Badge tone="success" dot size="md">
        Đã xuất bản
      </Badge>,
    );
    expect(out).toMatch(/<span aria-hidden="true" class="[^"]*rounded-full/);
    expect(out).toContain("text-sm");
  });
});

describe("choices", () => {
  it("keeps native checkbox and radio inputs", () => {
    expect(html(<Checkbox name="a" />)).toMatch(/<input type="checkbox"/);
    expect(html(<Radio name="b" value="1" />)).toMatch(/<input type="radio"/);
  });

  it("announces a switch as a switch, still a checkbox for forms", () => {
    const out = html(<Switch name="on" defaultChecked />);
    expect(out).toContain('type="checkbox"');
    expect(out).toContain('role="switch"');
    expect(out).toContain('checked=""');
    // Uncontrolled: the native state speaks, no stale aria-checked.
    expect(out).not.toContain("aria-checked");
  });

  it("mirrors a controlled switch in aria-checked", () => {
    const out = html(<Switch checked readOnly />);
    expect(out).toContain('aria-checked="true"');
  });

  it("puts the hint in the description, not the name, when given an id", () => {
    const out = html(
      <ChoiceCard>
        <Switch aria-describedby="h" />
        <ChoiceText label="Trộn đáp án" hint="Mỗi lượt một thứ tự" hintId="h" />
      </ChoiceCard>,
    );
    expect(out).toMatch(/^<label/);
    expect(out).toContain('id="h" aria-hidden="true"');
  });
});

describe("SegmentedControl", () => {
  const options = [
    { value: "recent", label: "Mới nộp" },
    { value: "score", label: "Điểm" },
  ] as const;

  it("is a fieldset of radios named by its legend", () => {
    const out = html(
      <SegmentedControl
        legend="Sắp xếp"
        name="sort"
        value="score"
        onValueChange={() => {}}
        options={options}
      />,
    );
    expect(out).toMatch(/^<fieldset/);
    expect(out).toContain('<legend class="sr-only">Sắp xếp</legend>');
    expect(out.match(/type="radio"/g)).toHaveLength(2);
    expect(out.match(/checked=""/g)).toHaveLength(1);
    expect(checkedValue(out)).toBe("score");
  });

  it("works uncontrolled, for forms that post without JavaScript", () => {
    const out = html(
      <SegmentedControl
        legend="Sắp xếp"
        name="sort"
        defaultValue="recent"
        options={options}
      />,
    );
    expect(checkedValue(out)).toBe("recent");
  });
});

describe("fields", () => {
  it("gives a textarea the input's border and focus states", () => {
    const out = html(<Textarea name="t" />);
    expect(out).toContain("border-input");
    expect(out).toContain("focus-visible:border-primary");
    expect(out).toContain("aria-invalid:border-danger-text");
  });

  it("draws every search box the same way", () => {
    const out = html(<SearchInput aria-label="Tìm" />);
    expect(out).toContain('type="search"');
    expect(out).toContain("rounded-full");
    expect(out).toContain("pl-11");
  });
});

describe("FormStatus", () => {
  it("is a live region even before there is anything to say", () => {
    const out = html(<FormStatus />);
    expect(out).toContain('aria-live="polite"');
    expect(out).not.toContain("<svg");
  });

  it("pairs an error with an icon, never color alone", () => {
    const out = html(<FormStatus tone="error">Chưa lưu được</FormStatus>);
    expect(out).toContain("text-danger-text");
    expect(out).toContain("<svg");
  });
});

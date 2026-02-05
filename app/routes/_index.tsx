import type { Route } from "./+types/_index";
import { Welcome } from "../welcome/welcome";

export const meta: Route.MetaFunction = () => [
  { title: "App Recorder" },
  { name: "description", content: "app router" },
];

export default function Index() {
  return <Welcome />;
}

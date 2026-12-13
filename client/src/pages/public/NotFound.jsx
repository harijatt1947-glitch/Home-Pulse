import { Button, Empty } from '../../components/ui.jsx';

export default function NotFound() {
  return (
    <div className="container section">
      <Empty title="Page not found" text="The page you are looking for does not exist.">
        <Button to="/">Back to home</Button>
      </Empty>
    </div>
  );
}

import Button from "./Button";

export default function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div role="alert" className="p-8 text-center text-sm text-red-600">
      <p>{message}</p>
      {onRetry && <Button className="mt-3" onClick={onRetry}>Retry</Button>}
    </div>
  );
}

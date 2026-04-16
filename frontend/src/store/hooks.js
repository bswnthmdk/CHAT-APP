import { useDispatch, useSelector } from "react-redux";

// Custom hooks for Redux with typed selectors and dispatch
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
